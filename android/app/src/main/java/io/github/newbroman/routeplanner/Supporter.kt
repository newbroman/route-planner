package io.github.newbroman.routeplanner

import android.app.Activity
import android.content.Context
import android.os.Build
import android.os.Handler
import android.os.Looper
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClient.BillingResponseCode
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.ConsumeParams
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import org.json.JSONArray
import org.json.JSONObject

/**
 * Three optional one-off supporter payments, as in Forest Toolkit. They unlock nothing. Each one is consumed as
 * soon as Play confirms it, so it can be bought again. Names and prices come from Google Play, never from the code.
 *
 * Nothing is shown, and Play is not contacted, unless this copy was installed by Google Play.
 * [changed] tells the page to redraw: "thanks" after a payment, "fail" after an error, otherwise "".
 */
class Supporter(context: Context, private val changed: (String) -> Unit) : PurchasesUpdatedListener {
    private val fromPlay = installedFromPlay(context)
    private val prefs = context.getSharedPreferences("supporter", Context.MODE_PRIVATE)
    private val main = Handler(Looper.getMainLooper())
    private val client by lazy {
        BillingClient.newBuilder(context)
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build()
    }

    // Written on the main thread, read by the page's bridge on another one.
    @Volatile private var products: List<ProductDetails> = emptyList()
    @Volatile private var pending = false

    fun state(): String = JSONObject()
        .put("pending", pending)
        .put("supported", prefs.getBoolean(SUPPORTED, false))
        .put("products", JSONArray().apply {
            products.forEach { p ->
                put(JSONObject().put("id", p.productId).put("name", p.name)
                    .put("price", p.oneTimePurchaseOfferDetails?.formattedPrice))
            }
        }).toString()

    fun start() {
        if (!fromPlay) return
        if (client.isReady) { refresh(); return }
        client.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(r: BillingResult) {
                if (r.responseCode == BillingResponseCode.OK) refresh()
            }
            override fun onBillingServiceDisconnected() {}
        })
    }

    fun end() { if (fromPlay) client.endConnection() }

    private fun refresh() {
        val wanted = IDS.map {
            QueryProductDetailsParams.Product.newBuilder().setProductId(it)
                .setProductType(BillingClient.ProductType.INAPP).build()
        }
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(wanted).build()) { r, found ->
            // After a failed query (no connection, say) keep what Play said before.
            if (r.responseCode == BillingResponseCode.OK) main.post {
                products = found.productDetailsList.filter { it.oneTimePurchaseOfferDetails != null }
                    .sortedBy { IDS.indexOf(it.productId) }
                changed("")
            }
        }
        // Payments that completed while the app was closed are consumed now.
        val owned = QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()
        client.queryPurchasesAsync(owned) { r, purchases ->
            if (r.responseCode == BillingResponseCode.OK) handle(purchases)
        }
    }

    fun buy(activity: Activity, id: String) {
        val product = products.firstOrNull { it.productId == id } ?: return
        val item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(product).build()
        val r = client.launchBillingFlow(
            activity, BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(item)).build()
        )
        // An earlier payment not yet consumed also reaches onPurchasesUpdated, so only plain failures are told here.
        when (r.responseCode) {
            BillingResponseCode.OK, BillingResponseCode.USER_CANCELED, BillingResponseCode.ITEM_ALREADY_OWNED -> {}
            else -> changed("fail")
        }
    }

    override fun onPurchasesUpdated(r: BillingResult, purchases: MutableList<Purchase>?) {
        when (r.responseCode) {
            BillingResponseCode.OK -> handle(purchases.orEmpty())
            BillingResponseCode.USER_CANCELED -> {}
            BillingResponseCode.ITEM_ALREADY_OWNED -> refresh()
            else -> main.post { changed("fail") }
        }
    }

    private fun handle(purchases: List<Purchase>) {
        val ours = purchases.filter { p -> p.products.any { it in IDS } }
        ours.filter { it.purchaseState == Purchase.PurchaseState.PURCHASED }.forEach { p ->
            client.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.purchaseToken).build()) { r, _ ->
                if (r.responseCode == BillingResponseCode.OK) main.post {
                    prefs.edit().putBoolean(SUPPORTED, true).apply()
                    changed("thanks")
                }
            }
        }
        main.post {
            pending = ours.any { it.purchaseState == Purchase.PurchaseState.PENDING }
            changed("")
        }
    }

    private companion object {
        val IDS = listOf("supporter_small", "supporter_medium", "supporter_large")
        const val SUPPORTED = "supported"

        fun installedFromPlay(context: Context): Boolean = try {
            val pm = context.packageManager
            val installer = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                pm.getInstallSourceInfo(context.packageName).installingPackageName
            } else {
                @Suppress("DEPRECATION") pm.getInstallerPackageName(context.packageName)
            }
            installer == "com.android.vending"
        } catch (_: Exception) { false }
    }
}
