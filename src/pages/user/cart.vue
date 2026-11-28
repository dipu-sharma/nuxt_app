<template>
  <div class="text-text">
    <div class="flex items-center justify-between mb-4 sm:mb-5">
      <p class="text-text opacity-60 text-sm sm:text-base font-medium tracking-wide">{{ cartItems.length }} item(s) waiting for you</p>
      <button v-if="cartItems.length" @click="confirmClear"
        class="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold text-xs sm:text-sm tracking-widest uppercase flex items-center gap-1 sm:gap-2 shadow-sm">
        <Icon name="mdi:trash-can-outline" class="w-4 h-4 sm:w-4 sm:h-4" /> <span class="hidden sm:inline">Clear Cart</span><span class="sm:hidden">Clear</span>
      </button>
    </div>

    <div v-if="loading && !cartItems.length" class="flex flex-col items-center justify-center py-32">
      <div class="relative">
        <div class="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <div class="absolute inset-0 bg-gradient-to-tr from-cyan-400 to-purple-500 rounded-full blur-xl opacity-30 animate-pulse" />
      </div>
    </div>

    <div v-else-if="!cartItems.length"
      class="text-center py-24 bg-card/60 backdrop-blur-2xl border border-white/20 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] rounded-[3rem]">
      <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500/10 to-cyan-500/10 flex items-center justify-center mx-auto mb-6 shadow-inner border border-white/10">
        <Icon name="mdi:cart-outline" class="w-12 h-12 text-primary opacity-60" />
      </div>
      <h2 class="text-3xl font-bold text-text mb-3">Your cart is empty</h2>
      <p class="text-text opacity-60 mb-8 max-w-sm mx-auto text-lg">Looks like you haven't added anything yet. Let's find something special!</p>
      <NuxtLink to="/" class="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-bold rounded-full hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all text-lg">
        <Icon name="mdi:shopping-outline" class="w-6 h-6" /> Browse Collection
      </NuxtLink>
    </div>

      <!-- Cart Content -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <!-- Items List -->
        <div class="lg:col-span-7 xl:col-span-8 space-y-4 sm:space-y-6">
          <div v-for="item in cartItems" :key="item.product_id"
            class="bg-card/60 backdrop-blur-xl border border-white/20 shadow-lg shadow-black/5 rounded-[1.5rem] sm:rounded-[2rem] p-3 sm:p-5 flex flex-row gap-3 sm:gap-6 transition-all hover:shadow-xl group">
            <div
              class="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 bg-secondary/30 rounded-[1rem] sm:rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
              <img v-if="item.image_url || item.url || item.image" :src="item.image_url || item.url || item.image"
                :alt="item.name"
                loading="lazy" decoding="async"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <Icon v-else name="mdi:image-outline" class="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" />
            </div>
            <div class="flex-1 flex flex-col justify-between">
              <div class="flex justify-between items-start gap-2">
                <div>
                  <h3 class="font-bold text-sm sm:text-xl text-text line-clamp-2 leading-tight mb-0.5 sm:mb-1">{{ item.name }}</h3>
                  <p class="text-text opacity-50 text-[11px] sm:text-sm font-medium">{{ item.variant || '' }}</p>
                </div>
                <button @click="removeItem(item.id)"
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
                  <Icon name="mdi:close" class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>

              <!-- Stock Warning -->
              <div v-if="item.quantity > item.total_available_quantity"
                class="mt-2 text-xs font-bold text-red-500 flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
                <Icon name="mdi:alert-circle-outline" class="w-4 h-4 flex-shrink-0" />
                <span>Only {{ item.total_available_quantity }} units available. Please reduce quantity or remove
                  item.</span>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 sm:gap-4 mt-2 sm:mt-auto sm:pt-4">
                <span
                  class="text-lg sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-cyan-500">₹{{
                    item.price?.toLocaleString('en-IN') }}</span>

                <!-- Quantity Controls -->
                <div
                  class="flex items-center bg-background border border-border/60 rounded-full overflow-hidden shadow-inner p-1">
                  <button :disabled="item.quantity <= 1" @click="updateQty(item, item.quantity - 1)"
                    class="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-text hover:bg-secondary disabled:opacity-30 disabled:hover:bg-transparent transition-colors">
                    <Icon name="mdi:minus" class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <span class="w-8 sm:w-10 text-center font-bold text-xs sm:text-sm">{{ item.quantity }}</span>
                  <button @click="updateQty(item, item.quantity + 1)"
                    class="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-text hover:bg-secondary transition-colors">
                    <Icon name="mdi:plus" class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-5 xl:col-span-4 sticky top-8">
          <div
            class="bg-card/80 backdrop-blur-2xl border border-white/20 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 relative overflow-hidden">
            <div
              class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none">
            </div>

            <h2 class="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-text">Order Summary</h2>

            <!-- Coupon Code -->
            <div class="mb-8">
              <p class="text-[10px] font-bold uppercase tracking-widest text-text opacity-50 mb-3">Promo Code</p>
              <div class="flex gap-2">
                <input v-model="couponCode" type="text" placeholder="Enter code"
                  class="flex-1 bg-background border border-border/60 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all text-text" />
                <button @click="applyCoupon" :disabled="applyingCoupon"
                  class="px-6 py-3 bg-secondary text-text font-bold rounded-xl hover:bg-primary hover:text-white transition-colors disabled:opacity-50">
                  <span v-if="!applyingCoupon">Apply</span>
                  <Icon v-else name="mdi:loading" class="w-5 h-5 animate-spin" />
                </button>
              </div>
              <div v-if="discount > 0"
                class="mt-3 flex items-center justify-between bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2.5 text-green-600 text-sm font-semibold">
                <span class="flex items-center gap-2">
                  <Icon name="mdi:check-circle" /> Coupon Applied!
                </span>
                <button @click="removeCoupon" class="hover:text-green-800">
                  <Icon name="mdi:close" />
                </button>
              </div>
            </div>

            <div class="space-y-4 text-sm font-medium border-t border-border/50 pt-6">
              <div class="flex justify-between text-text/70">
                <span>Subtotal</span>
                <span>₹{{ subtotal.toLocaleString('en-IN') }}</span>
              </div>
              <div v-if="discount > 0" class="flex justify-between text-emerald-500">
                <span>Discount</span>
                <span>-₹{{ discount.toLocaleString('en-IN') }}</span>
              </div>
              <div class="flex justify-between text-text/70">
                <span>Shipping</span>
                <span
                  class="text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Free</span>
              </div>
            </div>

            <div class="border-t border-border/50 mt-6 pt-6">
              <div class="flex justify-between items-end">
                <span class="text-text opacity-70 font-semibold uppercase tracking-widest text-xs">Total Amount</span>
                <span
                  class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">₹{{
                    total.toLocaleString('en-IN') }}</span>
              </div>
            </div>

            <button @click="proceedToCheckout" :disabled="hasOutOfStockItems"
              class="w-full mt-8 relative group overflow-hidden rounded-[1.5rem] font-bold text-lg text-white shadow-xl hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-indigo-500/30 transition-all h-14 disabled:opacity-50 disabled:pointer-events-none">
              <div
                class="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 transition-transform duration-500 group-hover:scale-105">
              </div>
              <div class="relative flex items-center justify-center gap-2 h-full">
                Checkout
                <Icon name="mdi:arrow-right" class="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            <router-link to="/"
              class="block text-center mt-6 text-sm font-bold text-text opacity-50 hover:opacity-100 hover:text-primary transition-colors tracking-wide">
              ← Continue Shopping
            </router-link>
          </div>
        </div>
      </div>

    <!-- Checkout Dialog -->
    <v-dialog v-model="checkoutDialog" max-width="600" :fullscreen="$vuetify.display.smAndDown" persistent>
      <div v-if="paymentStep === 1" class="bg-card/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-t-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 h-full flex flex-col">
        <h2 class="text-xl sm:text-2xl font-extrabold mb-4 sm:mb-6 text-text flex items-center gap-3 mt-4 sm:mt-0">
          <Icon name="mdi:lock-outline" class="text-primary w-6 h-6 sm:w-8 sm:h-8" /> Secure Checkout
        </h2>

        <div class="space-y-6">
          <div>
            <label class="block text-xs font-bold uppercase tracking-widest text-text opacity-50 mb-2">Delivery
              Address</label>
            <v-select v-model="selectedAddress" :items="addresses" item-title="address_line1" item-value="id"
              placeholder="Select your address" variant="outlined" rounded="lg" hide-details />
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-widest text-text opacity-50 mb-2">Payment
              Method</label>
            <div class="grid grid-cols-2 gap-4">
              <button @click="paymentMethod = 'COD'"
                class="p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-sm font-semibold text-center"
                :class="paymentMethod === 'COD' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text/70 hover:border-primary/30'">
                <Icon name="mdi:cash" class="w-6 h-6 mb-1" /> Cash on Delivery
              </button>
              <button @click="paymentMethod = 'UPI'"
                class="p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-sm font-semibold text-center"
                :class="paymentMethod === 'UPI' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text/70 hover:border-primary/30'">
                <Icon name="mdi:qrcode" class="w-6 h-6 mb-1" /> UPI Payment
              </button>
              <button @click="paymentMethod = 'DEBIT_CARD'"
                class="p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-sm font-semibold text-center"
                :class="paymentMethod === 'DEBIT_CARD' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text/70 hover:border-primary/30'">
                <Icon name="mdi:credit-card-outline" class="w-6 h-6 mb-1" /> Debit Card
              </button>
              <button @click="paymentMethod = 'CREDIT_CARD'"
                class="p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 text-sm font-semibold text-center"
                :class="paymentMethod === 'CREDIT_CARD' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text/70 hover:border-primary/30'">
                <Icon name="mdi:credit-card-check-outline" class="w-6 h-6 mb-1" /> Credit Card
              </button>
            </div>
          </div>

          <div>
            <label class="block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-text opacity-50 mb-2">Order Notes
              (Optional)</label>
            <textarea v-model="orderNotes" rows="2" placeholder="Any special instructions?"
              class="w-full bg-background border border-border/60 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all text-text resize-none"></textarea>
          </div>
        </div>

        <div class="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 mt-8 sm:mt-10 mb-4 sm:mb-0">
          <button @click="cancelCheckout"
            class="px-6 py-3.5 rounded-xl font-bold text-text/70 hover:bg-secondary transition-colors w-full sm:w-auto">
            Cancel
          </button>
          <button @click="placeOrder" :disabled="placingOrder"
            class="flex-1 bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all flex items-center justify-center gap-2 py-3.5">
          <Icon v-if="placingOrder" name="mdi:loading" class="w-5 h-5 animate-spin" />
            <span v-else>Confirm & Pay ₹{{ total.toLocaleString('en-IN') }}</span>
          </button>
        </div>
      </div>

      <div v-else-if="paymentStep === 2" class="bg-card border border-white/20 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl w-full max-w-xl p-5 sm:p-8 h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto relative animate-[scaleIn_0.3s_ease-out] flex flex-col">
        
        <!-- UPI & QR Code Scan View -->
        <div v-if="paymentMethod === 'UPI'" class="flex flex-col items-center text-center">
          <div class="flex items-center gap-2 mb-1.5 text-primary font-black text-xl sm:text-2xl">
            <Icon name="mdi:qrcode-scan" class="w-7 h-7 text-primary" />
            <span>Scan UPI QR Code to Pay</span>
          </div>
          <p class="text-xs sm:text-sm text-text/60 mb-4">
            Scan using any UPI App: Google Pay, PhonePe, Paytm, BHIM, Cred
          </p>

          <!-- Scannable QR Code Image -->
          <div class="p-4 bg-white rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center justify-center mb-4 relative group">
            <img v-if="upiQrCodeData" :src="upiQrCodeData" alt="Scan UPI QR Code" class="w-52 h-52 sm:w-56 sm:h-56 object-contain" />
            <div v-else class="w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
              <Icon name="mdi:loading" class="w-8 h-8 animate-spin text-primary" />
            </div>
            <div class="mt-2 text-[11px] font-semibold text-gray-500 flex items-center gap-1.5">
              <Icon name="mdi:shield-check" class="text-emerald-500 w-4 h-4" /> NPCI Standard Dynamic UPI
            </div>
          </div>

          <!-- Payment Details Box -->
          <div class="w-full bg-background/80 border border-border/80 rounded-2xl p-3.5 sm:p-4 mb-4 text-left space-y-2">
            <div class="flex justify-between items-center text-sm">
              <span class="text-text/60 font-medium">Merchant:</span>
              <span class="font-bold text-text">Dipu Enterprises</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span class="text-text/60 font-medium">Payable Amount:</span>
              <span class="font-extrabold text-primary text-base">₹{{ total.toLocaleString('en-IN') }}</span>
            </div>
            <div class="flex justify-between items-center text-sm pt-1 border-t border-border/40">
              <span class="text-text/60 font-medium">UPI ID:</span>
              <div class="flex items-center gap-2">
                <code class="bg-card px-2 py-0.5 rounded-lg text-xs font-mono font-bold text-primary">{{ upiId || 'dipuenterprises@okhdfcbank' }}</code>
                <button @click="copyUpiId" class="p-1 text-text/60 hover:text-primary transition-colors" title="Copy UPI ID">
                  <Icon :name="copiedUpi ? 'mdi:check' : 'mdi:content-copy'" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Mobile App Deep Link -->
          <div v-if="upiUri" class="w-full sm:hidden mb-4">
            <a :href="upiUri" class="w-full py-3 px-4 bg-primary/10 border border-primary/30 rounded-xl text-primary font-bold text-sm flex items-center justify-center gap-2">
              <Icon name="mdi:cellphone-arrow-down" class="w-5 h-5" /> Open in UPI App
            </a>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 w-full mt-2">
            <button @click="cancelCheckout"
              class="px-6 py-3.5 rounded-xl font-bold text-text/70 hover:bg-secondary transition-colors w-full sm:w-auto">
              Cancel
            </button>
            <button @click="confirmUpiPayment" :disabled="processingPayment"
              class="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all flex items-center justify-center gap-2 py-3.5">
              <Icon v-if="processingPayment" name="mdi:loading" class="w-5 h-5 animate-spin" />
              <span v-else class="flex items-center gap-2">
                <Icon name="mdi:check-circle-outline" class="w-5 h-5" /> I Have Paid & Confirm
              </span>
            </button>
          </div>
        </div>

        <!-- Card Payment Stripe View -->
        <div v-else class="flex flex-col h-full">
          <div class="flex items-center justify-between mb-4 mt-2 sm:mt-0">
            <h2 class="text-xl sm:text-2xl font-black text-text flex items-center gap-2">
              <Icon name="mdi:credit-card-outline" class="text-primary w-6 h-6 sm:w-8 sm:h-8" />
              <span>Card Payment</span>
            </h2>
            <span v-if="isMockMode" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center gap-1">
              <Icon name="mdi:test-tube" class="w-3.5 h-3.5" /> Stripe Test Mode
            </span>
          </div>

          <!-- Sandbox Simulator Terminal -->
          <div v-if="isMockMode" class="space-y-4 mb-4">
            <!-- Simulated Credit Card Graphic -->
            <div class="relative w-full h-44 rounded-2xl p-5 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-white/10 flex flex-col justify-between overflow-hidden">
              <div class="absolute -right-8 -bottom-8 w-40 h-40 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none"></div>
              <div class="flex justify-between items-center">
                <div class="flex items-center gap-2">
                  <div class="w-9 h-6 bg-amber-400/80 rounded-md"></div>
                  <Icon name="mdi:contactless-payment" class="w-5 h-5 text-white/60" />
                </div>
                <span class="text-xs font-mono font-bold tracking-widest text-white/70">STRIPE TEST</span>
              </div>
              <div>
                <div class="font-mono text-lg sm:text-xl tracking-widest font-semibold text-white/95 drop-shadow">
                  {{ formatCardNumber(selectedSimCard) }}
                </div>
              </div>
              <div class="flex justify-between items-end text-xs text-white/80">
                <div>
                  <div class="text-[9px] uppercase tracking-wider text-white/40">Card Holder</div>
                  <div class="font-medium tracking-wide">TEST CUSTOMER</div>
                </div>
                <div>
                  <div class="text-[9px] uppercase tracking-wider text-white/40">Expires</div>
                  <div class="font-mono">12/28</div>
                </div>
                <div>
                  <div class="text-[9px] uppercase tracking-wider text-white/40">CVC</div>
                  <div class="font-mono">123</div>
                </div>
              </div>
            </div>

            <!-- Stripe Test Cards Selector -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-[11px] font-bold uppercase tracking-wider text-text/60">
                  Select Stripe Test Card Scenario:
                </label>
                <a href="https://docs.stripe.com/testing" target="_blank" class="text-[11px] text-primary hover:underline flex items-center gap-0.5">
                  Docs <Icon name="mdi:open-in-new" class="w-3 h-3" />
                </a>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  v-for="card in stripeTestCards"
                  :key="card.number"
                  @click="selectedSimCard = card.number"
                  class="p-2.5 rounded-xl border text-left transition-all flex flex-col gap-0.5"
                  :class="selectedSimCard === card.number ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm' : 'border-border/70 hover:border-border text-text/70'"
                >
                  <div class="flex items-center justify-between">
                    <span class="font-semibold">{{ card.label }}</span>
                    <span :class="card.success ? 'text-emerald-500' : 'text-rose-500'" class="text-[10px] font-bold">
                      {{ card.badge }}
                    </span>
                  </div>
                  <span class="font-mono text-[11px] text-text/60">{{ card.formatted }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Real Stripe Elements Container (when not mock) -->
          <div v-else id="payment-element" class="min-h-[250px] mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl border border-border bg-background">
            <div v-if="!elementsObj" class="flex justify-center items-center h-[200px]">
               <Icon name="mdi:loading" class="w-8 h-8 animate-spin text-primary" />
            </div>
          </div>

          <div class="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 mt-auto sm:mt-8 pt-4 sm:pt-0 mb-4 sm:mb-0">
            <button @click="cancelCheckout"
              class="px-6 py-3.5 rounded-xl font-bold text-text/70 hover:bg-secondary transition-colors w-full sm:w-auto">
              Cancel
            </button>
            <button @click="confirmOnlinePayment" :disabled="processingPayment || (!isMockMode && !elementsObj)"
              class="flex-1 bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all flex items-center justify-center gap-2 py-3.5">
              <Icon v-if="processingPayment" name="mdi:loading" class="w-5 h-5 animate-spin" />
              <span v-else>Pay ₹{{ total.toLocaleString('en-IN') }}</span>
            </button>
          </div>
        </div>

      </div>
    </v-dialog>
    <!-- Delete Confirmation Dialog -->
    <SharedConfirmDialog
      v-model="deleteDialog"
      title="Remove Item"
      message="Are you sure you want to remove this item from your cart?"
      @confirm="handleRemoveItem"
    />
  </div>
</template>

<script setup>
import { toast } from 'vue3-toastify'
import { loadStripe } from '@stripe/stripe-js'
import { useCart } from '~/composables/useCart'
import { useCoupons } from '~/composables/useCoupons'
import { useOrders } from '~/composables/useOrders'
import { useAddress } from '~/composables/useAddress'
import { usePayments } from '~/composables/usePayments'
import { useCartStore } from '~/stores/cartStore'
import { computed, ref, onMounted } from 'vue'

definePageMeta({ title: 'My Cart', middleware: ['auth-role'], layout: 'user' })

useSeoMeta({
  title: 'My Shopping Cart | D-Shop',
  description: 'Review your items and proceed to checkout.',
  ogTitle: 'My Shopping Cart | D-Shop',
  robots: 'noindex, nofollow' // We do not want search engines indexing the private cart page
})

const cartStore = useCartStore()

const loading = computed(() => cartStore.loading)
const cartId = computed(() => cartStore.cartId)
const deleteDialog = ref(false)
const removingItemId = ref(null)

const cartItems = computed(() => {
  if (!Array.isArray(cartStore.items)) return []
  return cartStore.items.map(item => ({
    product_id: item.product?.product_id,
    name: item.product?.product_name || item.product?.name,
    price: item.product?.selling_price || item.product?.price || 0,
    image_url: item.product?.images?.[0]?.url || item.product?.images?.[0]?.image_url || '',
    quantity: item.quantity,
    id: item.id,
    total_available_quantity: item.product?.total_available_quantity !== undefined ? item.product.total_available_quantity : 999999
  }))
})

const addresses = ref([])
const couponCode = ref('')
const applyingCoupon = ref(false)
const discount = ref(0)
const appliedCouponId = ref(null)
const checkoutDialog = ref(false)
const selectedAddress = ref(null)
const paymentMethod = ref('COD')
const orderNotes = ref('')
const placingOrder = ref(false)

// Stripe state
const paymentStep = ref(1)
const stripeObj = ref(null)
const elementsObj = ref(null)
const clientSecret = ref(null)
const paymentIntentId = ref(null)
const processingPayment = ref(false)
const isMockMode = ref(false)
const selectedSimCard = ref('4242424242424242')

const stripeTestCards = [
  { label: 'Payment Success', number: '4242424242424242', formatted: '4242 •••• •••• 4242', badge: 'Success', success: true },
  { label: 'Card Declined', number: '4000000000000002', formatted: '4000 0000 0000 0002', badge: 'Declined', success: false },
  { label: 'Insufficient Funds', number: '4000000000000127', formatted: '4000 0000 0000 0127', badge: 'No Funds', success: false },
  { label: 'Expired Card', number: '4000000000000069', formatted: '4000 0000 0000 0069', badge: 'Expired', success: false },
  { label: 'Incorrect CVC', number: '4000000000000119', formatted: '4000 0000 0000 0119', badge: 'Bad CVC', success: false },
  { label: 'Processing Error', number: '4000000000000110', formatted: '4000 0000 0000 0110', badge: 'Error', success: false },
]

const formatCardNumber = (num) => {
  if (!num) return '•••• •••• •••• ••••'
  return num.replace(/(\d{4})(?=\d)/g, '$1 ')
}

// UPI & QR state
const upiQrCodeData = ref('')
const upiUri = ref('')
const upiId = ref('dipuenterprises@okhdfcbank')
const copiedUpi = ref(false)

const subtotal = computed(() => cartItems.value.reduce((s, i) => s + i.price * i.quantity, 0))
const total = computed(() => Math.max(0, subtotal.value - discount.value))
const hasOutOfStockItems = computed(() => {
  return cartItems.value.some(item => item.quantity > item.total_available_quantity)
})

const loadCart = async () => {
  await cartStore.fetchCart()
}

const loadAddresses = async () => {
  try {
    const { getAddresses } = useAddress()
    const res = await getAddresses()
    addresses.value = res?.data || []
    if (addresses.value.length) selectedAddress.value = addresses.value.find(a => a.is_default)?.id || addresses.value[0].id
  } catch { }
}

const removeItem = (item_id) => {
  removingItemId.value = item_id
  deleteDialog.value = true
}

const handleRemoveItem = async () => {
  const item_id = removingItemId.value
  if (!item_id) return
  try {
    const { removeFromCart } = useCart()
    await removeFromCart(item_id)
    await cartStore.fetchCart()
    toast.success('Item removed')
    deleteDialog.value = false
  } catch { toast.error('Failed to remove item') }
}

const updateQty = async (item, qty) => {
  if (qty < 1) return
  try {
    const { updateCart } = useCart()
    const itemsPayload = cartItems.value.map(i => ({
      product_id: i.product_id,
      quantity: i.product_id === item.product_id ? qty : i.quantity
    }))
    await updateCart(cartId.value, itemsPayload)
    await cartStore.fetchCart()
  } catch { toast.error('Failed to update quantity') }
}

const confirmClear = async () => {
  if (!cartId.value) return
  try {
    const { clearCart } = useCart()
    await clearCart(cartId.value)
    await cartStore.fetchCart()
    toast.success('Cart cleared')
  } catch { toast.error('Failed to clear cart') }
}

const applyCoupon = async () => {
  if (!couponCode.value) return
  applyingCoupon.value = true
  try {
    const { validateCoupon } = useCoupons()
    const res = await validateCoupon(couponCode.value, subtotal.value)
    discount.value = res?.data?.discount_amount || 0
    toast.success(`Coupon applied! You save ₹${discount.value}`)
  } catch { toast.error('Invalid or expired coupon') }
  finally { applyingCoupon.value = false }
}

const removeCoupon = () => { couponCode.value = ''; discount.value = 0 }

const proceedToCheckout = () => {
  loadAddresses()
  checkoutDialog.value = true
}

const placeOrder = async () => {
  if (!selectedAddress.value) return toast.error('Please select a delivery address')
  placingOrder.value = true
  
  try {
    const { createOrder } = useOrders()
    const mappedPaymentMethod = paymentMethod.value === 'CREDIT_CARD' || paymentMethod.value === 'DEBIT_CARD' ? 'card' : 
                                paymentMethod.value === 'UPI' ? 'upi' : 'cod'
    
    // 1. Create the DRAFT Order First
    const res = await createOrder({
      address_id: selectedAddress.value,
      payment_method: mappedPaymentMethod,
      coupon_code: couponCode.value || undefined,
      notes: orderNotes.value || undefined,
    })
    
    // 2. Grab the Draft Order ID and initialize payment
    const orderId = res?.data?.order_id || res?.data?.id
    if (!orderId) throw new Error('Order creation failed on backend')

    await initializeStripe(orderId, mappedPaymentMethod)
    
  } catch (err) {
    console.error(err)
    const msg = err?.data?.detail || err?.message || 'Failed to initiate order checkout'
    toast.error(msg)
  } finally {
    placingOrder.value = false
  }
}

const initializeStripe = async (orderId, mappedPaymentMethod) => {
  try {
    const { getConfig, createIntent } = usePayments()
    
    // Pass the Draft Order ID and selected method to the backend with explicit idempotency key
    const idempotencyKey = `intent_${orderId}_${mappedPaymentMethod}`
    const intentRes = await createIntent({
      order_id: orderId,
      currency: 'inr',
      payment_method: mappedPaymentMethod
    }, idempotencyKey)
    
    const intentData = intentRes?.data || intentRes

    // Use the Stripe Payment Intent ID (pi_xxx / pi_mock_xxx) for confirm calls
    paymentIntentId.value = intentData?.stripe_payment_intent_id ?? null

    // If UPI method selected, display the dynamic QR Code interface immediately!
    if (mappedPaymentMethod === 'upi') {
      upiQrCodeData.value = intentData?.qr_code_data || ''
      upiUri.value = intentData?.upi_uri || ''
      upiId.value = intentData?.upi_id || 'dipuenterprises@okhdfcbank'
      paymentStep.value = 2
      return
    }

    // If client_secret is null, it's an offline method like COD! Checkout is complete.
    const secret = intentData?.client_secret
    if (!secret) {
      toast.success('Order placed successfully!')
      checkoutDialog.value = false
      await cartStore.fetchCart()
      navigateTo('/user?tab=orders')
      return
    }
    
    // Otherwise, it's a card online method. Transition to Step 2.
    paymentStep.value = 2
    clientSecret.value = secret
    
    const confRes = await getConfig()
    const pubKey = confRes?.data?.publishable_key || confRes?.publishable_key

    // Check if running in sandbox/mock simulation mode
    isMockMode.value = (
      !pubKey ||
      pubKey.includes('your_stripe_publishable_key') ||
      secret.startsWith('pi_mock_') ||
      secret.includes('mock')
    )

    if (isMockMode.value) {
      // In sandbox mode: do not load external Stripe.js Elements
      // Directly render the Stripe Simulator Terminal in UI
      elementsObj.value = true
      return
    }
    
    if (!pubKey) throw new Error('Stripe config missing')
    stripeObj.value = await loadStripe(pubKey)
    if (!stripeObj.value) throw new Error('Failed to load Stripe')
    elementsObj.value = stripeObj.value.elements({ clientSecret: clientSecret.value })
    const paymentElement = elementsObj.value.create('payment')
    
    setTimeout(() => {
      paymentElement.mount('#payment-element')
    }, 200)
    
  } catch (err) {
    console.error(err)
    toast.error('Failed to initialize payment gateway')
  }
}

const copyUpiId = () => {
  if (!upiId.value) return
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(upiId.value)
  }
  copiedUpi.value = true
  toast.info('UPI ID copied to clipboard!')
  setTimeout(() => { copiedUpi.value = false }, 2000)
}

const confirmUpiPayment = async () => {
  if (!paymentIntentId.value) return
  processingPayment.value = true
  try {
    const { confirmPayment } = usePayments()
    await confirmPayment({ payment_intent_id: paymentIntentId.value })
    
    toast.success('UPI Payment verified & order placed successfully!')
    cancelCheckout()
    await cartStore.fetchCart()
    navigateTo('/user?tab=orders')
  } catch (err) {
    console.error(err)
    const msg = err?.data?.detail || err?.data?.message || err?.message || 'UPI Payment verification failed on server'
    toast.error(msg)
  } finally {
    processingPayment.value = false
  }
}

const confirmOnlinePayment = async () => {
  processingPayment.value = true
  try {
    const { confirmPayment } = usePayments()

    // Handle Sandbox Mock Mode Confirmation
    if (isMockMode.value) {
      let token = ''
      if (selectedSimCard.value === '4000000000000002') token = '_fail_declined'
      else if (selectedSimCard.value === '4000000000000127') token = '_fail_funds'
      else if (selectedSimCard.value === '4000000000000069') token = '_fail_expired'
      else if (selectedSimCard.value === '4000000000000119') token = '_fail_cvc'
      else if (selectedSimCard.value === '4000000000000110') token = '_fail_processing'

      const targetIntent = `${paymentIntentId.value}${token}`
      await confirmPayment({ payment_intent_id: targetIntent })

      toast.success('Payment completed and order placed successfully!')
      cancelCheckout()
      await cartStore.fetchCart()
      navigateTo('/user?tab=orders')
      return
    }

    // Real Stripe Confirm
    if (!stripeObj.value || !elementsObj.value) return
    const { error, paymentIntent } = await stripeObj.value.confirmPayment({
      elements: elementsObj.value,
      redirect: 'if_required'
    })
    
    if (error) {
      toast.error(error.message)
      return
    }
    
    // Payment successful! Now strictly confirm it with the backend
    await confirmPayment({ payment_intent_id: paymentIntent.id || paymentIntentId.value })
    
    toast.success('Payment completed and order placed successfully!')
    cancelCheckout()
    await cartStore.fetchCart()
    navigateTo('/user?tab=orders')
    
  } catch (err) {
    console.error(err)
    const msg = err?.data?.detail || err?.data?.message || err?.message || 'Payment confirmation failed on server'
    toast.error(msg)
  } finally {
    processingPayment.value = false
  }
}

const cancelCheckout = () => {
  checkoutDialog.value = false
  setTimeout(() => { 
    paymentStep.value = 1 
    upiQrCodeData.value = ''
    upiUri.value = ''
  }, 300)
}

onMounted(() => { loadCart(); loadAddresses() })
</script>
