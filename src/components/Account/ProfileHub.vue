<template>
	<div class="space-y-6">
		<!-- Hero Profile Card -->
		<div
			class="bg-card/80 backdrop-blur-2xl border border-border shadow-xl rounded-[2rem] overflow-hidden"
			style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
		>
			<div class="relative h-28 sm:h-32 bg-gradient-to-br from-indigo-500/25 via-primary/20 to-cyan-500/15">
				<div class="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-purple-500/10" />
			</div>

			<div class="px-5 sm:px-8 pb-6 sm:pb-8">
				<div class="flex flex-col md:flex-row md:items-end justify-between gap-5 -mt-10 mb-6">
					<div class="flex items-end gap-4">
						<ProfilePictureEditor :placeholder-icon="placeholderIcon" />
						<div class="pb-1">
							<div class="flex flex-wrap items-center gap-2.5">
								<h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
									{{ fullName }}
								</h1>
								<span
									class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest border"
									style="color: rgb(var(--color-primary)); background-color: rgba(var(--color-primary), 0.1); border-color: rgba(var(--color-primary), 0.25)"
								>
									{{ roleLabel }}
								</span>
								<span
									v-if="accountMeta.is_active !== false"
									class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
								>
									Active
								</span>
							</div>
							<p class="text-xs sm:text-sm text-text opacity-65 mt-1 font-medium">
								{{ profileForm.username || authStore.user?.email || authStore.user?.username || '—' }}
								<span v-if="memberSince" class="mx-1.5 opacity-40">•</span>
								<span v-if="memberSince">Member since {{ memberSince }}</span>
							</p>
						</div>
					</div>

					<div class="flex flex-wrap items-center gap-2.5">
						<NuxtLink
							v-if="mode === 'business' && authStore.role === 'BUSINESS_OWNER'"
							to="/business/settings"
							class="px-4 py-2 rounded-xl text-xs font-bold border border-border hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center gap-1.5 text-text"
						>
							<Icon name="mdi:store-cog-outline" class="w-4 h-4 text-primary" />
							Store Settings
						</NuxtLink>
						<button
							type="button"
							@click="showSessionsSection = !showSessionsSection"
							class="px-4 py-2 rounded-xl text-xs font-bold border border-border hover:border-primary/40 hover:bg-primary/5 transition-all flex items-center gap-1.5 text-text"
						>
							<Icon name="mdi:devices" class="w-4 h-4 text-primary" />
							{{ showSessionsSection ? 'Hide Devices' : 'Active Devices' }}
						</button>
					</div>
				</div>

				<!-- Quick Profile Stat Summary -->
				<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
					<div class="p-4 rounded-2xl bg-background/70 border border-border/60">
						<div class="flex items-center justify-between mb-1.5">
							<span class="text-[10px] font-bold uppercase tracking-widest opacity-55">Total Orders</span>
							<Icon name="mdi:package-variant-closed" class="w-4 h-4 text-primary" />
						</div>
						<p class="text-2xl font-black text-text">{{ ordersList.length }}</p>
						<p class="text-[11px] opacity-60 mt-0.5">
							{{ latestOrder ? `Latest #${latestOrder.order_number || latestOrder.id}` : 'No orders yet' }}
						</p>
					</div>

					<div class="p-4 rounded-2xl bg-background/70 border border-border/60">
						<div class="flex items-center justify-between mb-1.5">
							<span class="text-[10px] font-bold uppercase tracking-widest opacity-55">Saved Addresses</span>
							<Icon name="mdi:map-marker-outline" class="w-4 h-4 text-emerald-500" />
						</div>
						<p class="text-2xl font-black text-text">{{ addressesList.length }}</p>
						<p class="text-[11px] opacity-60 mt-0.5 truncate">
							{{ defaultAddress ? `${defaultAddress.city}, ${defaultAddress.pincode}` : 'No default address' }}
						</p>
					</div>

					<div class="p-4 rounded-2xl bg-background/70 border border-border/60">
						<div class="flex items-center justify-between mb-1.5">
							<span class="text-[10px] font-bold uppercase tracking-widest opacity-55">
								{{ mode === 'business' ? 'Business' : mode === 'admin' ? 'Access Level' : 'Cart & Wishlist' }}
							</span>
							<Icon
								:name="mode === 'business' ? 'mdi:store-outline' : mode === 'admin' ? 'mdi:shield-check-outline' : 'mdi:cart-heart'"
								class="w-4 h-4 text-indigo-500"
							/>
						</div>
						<template v-if="mode === 'business'">
							<p class="text-base font-extrabold text-text truncate">
								{{ businessProfile?.business_name || 'Business Account' }}
							</p>
							<p class="text-[11px] opacity-60 mt-0.5">
								Status: {{ businessProfile?.status || authStore.businessStatus || 'ACTIVE' }}
							</p>
						</template>
						<template v-else-if="mode === 'admin'">
							<p class="text-base font-extrabold text-text truncate">{{ roleLabel }}</p>
							<p class="text-[11px] opacity-60 mt-0.5">Platform Administration</p>
						</template>
						<template v-else>
							<p class="text-2xl font-black text-text">{{ cartTotal }} / {{ wishlistTotal }}</p>
							<p class="text-[11px] opacity-60 mt-0.5">Cart items / Saved wishlist</p>
						</template>
					</div>

					<div class="p-4 rounded-2xl bg-background/70 border border-border/60">
						<div class="flex items-center justify-between mb-1.5">
							<span class="text-[10px] font-bold uppercase tracking-widest opacity-55">Total Spend</span>
							<Icon name="mdi:currency-inr" class="w-4 h-4 text-amber-500" />
						</div>
						<p class="text-2xl font-black text-text">₹{{ totalOrderSpend.toLocaleString('en-IN') }}</p>
						<p class="text-[11px] opacity-60 mt-0.5">Across recent orders</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Active Devices Expandable Section -->
		<div v-if="showSessionsSection">
			<UserSessions />
		</div>

		<!-- Main 2-Column Profile Content -->
		<div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
			<!-- Left Column: Personal Info + Recent Orders + Security -->
			<div class="xl:col-span-7 space-y-6">
				<!-- Personal Details Card -->
				<div
					class="bg-card/80 backdrop-blur-2xl border border-border shadow-lg rounded-[2rem] p-6 sm:p-8"
					style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
				>
					<div class="flex items-center justify-between border-b border-border/60 pb-4 mb-6">
						<div>
							<h2 class="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
								<Icon name="mdi:card-account-details-outline" class="w-5 h-5 text-primary" />
								Personal Details
							</h2>
							<p class="text-xs text-text opacity-60 mt-0.5">Update your name, contact number, and bio</p>
						</div>
					</div>

					<form @submit.prevent="saveProfile" class="space-y-4">
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">First Name</label>
								<div class="relative">
									<Icon name="mdi:account-outline" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text opacity-40 w-4 h-4" />
									<input
										v-model="profileForm.first_name"
										type="text"
										required
										placeholder="First Name"
										class="w-full pl-10 pr-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text"
									/>
								</div>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Last Name</label>
								<div class="relative">
									<Icon name="mdi:account-outline" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text opacity-40 w-4 h-4" />
									<input
										v-model="profileForm.last_name"
										type="text"
										required
										placeholder="Last Name"
										class="w-full pl-10 pr-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text"
									/>
								</div>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Mobile Number</label>
								<div class="relative">
									<Icon name="mdi:phone-outline" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text opacity-40 w-4 h-4" />
									<input
										v-model="profileForm.mobile_number"
										type="tel"
										maxlength="10"
										@input="profileForm.mobile_number = filterDigits(profileForm.mobile_number, 10)"
										placeholder="10-digit number"
										class="w-full pl-10 pr-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text"
									/>
								</div>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Email</label>
								<div class="relative">
									<Icon name="mdi:email-outline" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text opacity-40 w-4 h-4" />
									<input
										:value="profileForm.username || authStore.user?.username || ''"
										type="email"
										disabled
										class="w-full pl-10 pr-4 py-3 bg-background/50 border border-border/60 rounded-xl text-sm text-text/60 cursor-not-allowed"
									/>
								</div>
							</div>
						</div>

						<div>
							<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Bio</label>
							<textarea
								v-model="profileForm.bio"
								rows="3"
								maxlength="500"
								placeholder="Tell us a little bit about yourself..."
								class="w-full bg-background border border-border/70 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-text resize-none"
							/>
						</div>

						<div class="flex justify-end pt-1">
							<button
								type="submit"
								:disabled="savingProfile"
								class="px-6 py-3 rounded-xl font-bold text-xs tracking-widest uppercase text-white bg-primary hover:opacity-90 shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
							>
								<Icon v-if="savingProfile" name="mdi:loading" class="w-4 h-4 animate-spin" />
								<Icon v-else name="mdi:content-save-outline" class="w-4 h-4" />
								Save Details
							</button>
						</div>
					</form>
				</div>

				<!-- Business Profile Details Card (Business Accounts Only) -->
				<div
					v-if="mode === 'business'"
					class="bg-card/80 backdrop-blur-2xl border border-border shadow-lg rounded-[2rem] p-6 sm:p-8"
					style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
				>
					<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4 mb-6">
						<div>
							<h2 class="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
								<Icon name="mdi:store-outline" class="w-5 h-5 text-primary" />
								Business Profile Details
							</h2>
							<p class="text-xs text-text opacity-60 mt-0.5">
								{{ canEditBusinessProfile ? 'Manage your business identity and headquarters address' : 'Registered business profile information' }}
							</p>
						</div>
						<button
							type="button"
							@click="loadBusinessDetails(true)"
							:disabled="loadingBusiness"
							class="text-xs font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded-full border border-primary/25 flex items-center gap-1.5 disabled:opacity-50"
						>
							<Icon name="mdi:refresh" class="w-3.5 h-3.5" :class="{ 'animate-spin': loadingBusiness }" />
							Refresh
						</button>
					</div>

					<form @submit.prevent="saveBusinessProfile" class="space-y-5">
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Business Name *</label>
								<input
									v-model="businessForm.business_name"
									type="text"
									required
									:disabled="!canEditBusinessProfile"
									placeholder="e.g. My Shop"
									class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
								/>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Business Type *</label>
								<div class="relative">
									<select
										v-model="businessForm.business_type"
										required
										:disabled="!canEditBusinessProfile"
										class="appearance-none w-full pl-4 pr-10 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									>
										<option value="ECOMMERCE">ECOMMERCE</option>
										<option value="RETAIL">RETAIL</option>
										<option value="SERVICE">SERVICE</option>
										<option value="WHOLESALE">WHOLESALE</option>
										<option value="MANUFACTURING">MANUFACTURING</option>
									</select>
									<Icon name="mdi:chevron-down" class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50 pointer-events-none" />
								</div>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Business Email</label>
								<input
									v-model="businessForm.email"
									type="email"
									:disabled="!canEditBusinessProfile"
									placeholder="e.g. contact@myshop.com"
									class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
								/>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Business Mobile</label>
								<input
									v-model="businessForm.mobile_number"
									type="text"
									:disabled="!canEditBusinessProfile"
									placeholder="Business phone number"
									class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
								/>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Website URL</label>
								<input
									v-model="businessForm.website"
									type="text"
									:disabled="!canEditBusinessProfile"
									placeholder="https://myshop.com"
									class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
								/>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Registration Number</label>
								<input
									v-model="businessForm.registration_number"
									type="text"
									:disabled="!canEditBusinessProfile"
									placeholder="REG-12345"
									class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
								/>
							</div>
							<div class="sm:col-span-2">
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Tax ID / GST</label>
								<input
									v-model="businessForm.tax_id"
									type="text"
									:disabled="!canEditBusinessProfile"
									placeholder="GST-12345 / PAN"
									class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
								/>
							</div>
						</div>

						<div class="border-t border-border/40 pt-4 space-y-4">
							<h3 class="text-xs font-bold uppercase tracking-widest opacity-65">Headquarters Address</h3>
							<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div class="sm:col-span-2">
									<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Address Line 1 *</label>
									<input
										v-model="businessForm.address.address_line_1"
										type="text"
										required
										:disabled="!canEditBusinessProfile"
										placeholder="Street / Building"
										class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									/>
								</div>
								<div class="sm:col-span-2">
									<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Address Line 2</label>
									<input
										v-model="businessForm.address.address_line_2"
										type="text"
										:disabled="!canEditBusinessProfile"
										placeholder="Suite / Area"
										class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									/>
								</div>
								<div>
									<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">City *</label>
									<input
										v-model="businessForm.address.city"
										type="text"
										required
										:disabled="!canEditBusinessProfile"
										placeholder="City"
										class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									/>
								</div>
								<div>
									<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">State *</label>
									<input
										v-model="businessForm.address.state"
										type="text"
										required
										:disabled="!canEditBusinessProfile"
										placeholder="State"
										class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									/>
								</div>
								<div>
									<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Country *</label>
									<input
										v-model="businessForm.address.country"
										type="text"
										required
										:disabled="!canEditBusinessProfile"
										placeholder="Country"
										class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									/>
								</div>
								<div>
									<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Zip Code *</label>
									<input
										v-model="businessForm.address.zip_code"
										type="text"
										required
										:disabled="!canEditBusinessProfile"
										placeholder="Zip / Pincode"
										class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text disabled:opacity-65"
									/>
								</div>
							</div>

							<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
								<label class="flex items-center gap-2 text-xs font-semibold text-text/80 cursor-pointer">
									<input v-model="businessForm.address.is_home" type="checkbox" :disabled="!canEditBusinessProfile" class="w-4 h-4 accent-primary" />
									Home
								</label>
								<label class="flex items-center gap-2 text-xs font-semibold text-text/80 cursor-pointer">
									<input v-model="businessForm.address.is_work" type="checkbox" :disabled="!canEditBusinessProfile" class="w-4 h-4 accent-primary" />
									Business
								</label>
								<label class="flex items-center gap-2 text-xs font-semibold text-text/80 cursor-pointer">
									<input v-model="businessForm.address.is_billing" type="checkbox" :disabled="!canEditBusinessProfile" class="w-4 h-4 accent-primary" />
									Billing
								</label>
								<label class="flex items-center gap-2 text-xs font-semibold text-text/80 cursor-pointer">
									<input v-model="businessForm.address.is_default" type="checkbox" :disabled="!canEditBusinessProfile" class="w-4 h-4 accent-primary" />
									Default
								</label>
							</div>
						</div>

						<div v-if="canEditBusinessProfile" class="flex justify-end pt-1">
							<button
								type="submit"
								:disabled="savingBusiness"
								class="px-6 py-3 rounded-xl font-bold text-xs tracking-widest uppercase text-white bg-primary hover:opacity-90 shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
							>
								<Icon v-if="savingBusiness" name="mdi:loading" class="w-4 h-4 animate-spin" />
								<Icon v-else name="mdi:store-check-outline" class="w-4 h-4" />
								Save Business Profile
							</button>
						</div>
					</form>
				</div>

				<!-- Recent Orders & Order History Card -->
				<div
					class="bg-card/80 backdrop-blur-2xl border border-border shadow-lg rounded-[2rem] p-6 sm:p-8"
					style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
				>
					<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4 mb-5">
						<div>
							<h2 class="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
								<Icon name="mdi:receipt-text-outline" class="w-5 h-5 text-primary" />
								Recent Orders
							</h2>
							<p class="text-xs text-text opacity-60 mt-0.5">Your latest orders, status, and quick tracking</p>
						</div>
						<div class="flex items-center gap-2">
							<button
								v-if="ordersList.length > 3"
								type="button"
								@click="showAllOrders = !showAllOrders"
								class="text-xs font-bold text-primary hover:underline px-3 py-1.5 rounded-full bg-primary/10"
							>
								{{ showAllOrders ? 'Show Recent (3)' : `Show All (${ordersList.length})` }}
							</button>
							<button
								v-if="mode === 'user'"
								type="button"
								@click="emit('navigate', 'orders')"
								class="text-xs font-bold text-text/75 hover:text-primary px-3 py-1.5 rounded-full border border-border"
							>
								Full History →
							</button>
						</div>
					</div>

					<div v-if="loadingOrders" class="space-y-3">
						<div v-for="i in 3" :key="i" class="h-16 rounded-2xl bg-secondary/40 animate-pulse" />
					</div>

					<div v-else-if="displayedOrders.length === 0" class="text-center py-10">
						<div class="w-14 h-14 mx-auto mb-3 rounded-2xl bg-secondary/60 flex items-center justify-center">
							<Icon name="mdi:package-variant-closed" class="w-7 h-7 text-text/40" />
						</div>
						<p class="text-sm font-semibold text-text/70">No orders placed yet</p>
						<p class="text-xs text-text/50 mt-1 mb-4">Orders placed with your account will appear here.</p>
						<NuxtLink
							to="/products"
							class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-white text-xs font-bold"
						>
							<Icon name="mdi:shopping-outline" class="w-4 h-4" />
							Browse Products
						</NuxtLink>
					</div>

					<div v-else class="space-y-3">
						<div
							v-for="order in displayedOrders"
							:key="order.id || order.order_id"
							@click="handleViewOrder(order)"
							class="p-4 rounded-2xl bg-background/70 border border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer flex items-center justify-between gap-4"
						>
							<div class="min-w-0">
								<div class="flex flex-wrap items-center gap-2 mb-1">
									<span class="font-bold text-sm text-text">#{{ order.order_number || order.order_id || order.id }}</span>
									<span
										class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
										:class="orderStatusBadge(order.status)"
									>
										{{ order.status || 'PENDING' }}
									</span>
								</div>
								<p class="text-xs text-text opacity-60">
									{{ formatDate(order.created_at) }} · {{ order.items?.length || 0 }} items
								</p>
							</div>
							<div class="text-right shrink-0 flex items-center gap-3">
								<div>
									<p class="font-black text-sm sm:text-base text-text">
										₹{{ Number(order.total_amount || order.total_price || 0).toLocaleString('en-IN') }}
									</p>
									<NuxtLink
										v-if="order.order_id || order.id"
										:to="`/orders/${order.order_id || order.id}/track`"
										@click.stop
										class="text-[11px] font-semibold text-primary hover:underline"
									>
										Track
									</NuxtLink>
								</div>
								<Icon name="mdi:chevron-right" class="w-4 h-4 opacity-40" />
							</div>
						</div>
					</div>
				</div>

				<!-- Security / Password Card -->
				<div
					class="bg-card/80 backdrop-blur-2xl border border-border shadow-lg rounded-[2rem] p-6 sm:p-8"
					style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
				>
					<div class="flex items-center justify-between border-b border-border/60 pb-4 mb-5">
						<div>
							<h2 class="text-lg sm:text-xl font-bold text-text flex items-center gap-2">
								<Icon name="mdi:lock-check-outline" class="w-5 h-5 text-amber-500" />
								Security & Password
							</h2>
							<p class="text-xs text-text opacity-60 mt-0.5">Change your account password anytime</p>
						</div>
					</div>

					<form @submit.prevent="changePassword" class="space-y-4">
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Current Password</label>
								<div class="relative">
									<input
										v-model="pwdForm.current"
										:type="showCurrentPwd ? 'text' : 'password'"
										required
										placeholder="Current password"
										class="w-full pl-3.5 pr-10 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text"
									/>
									<button type="button" @click="showCurrentPwd = !showCurrentPwd" class="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100">
										<Icon :name="showCurrentPwd ? 'mdi:eye-off-outline' : 'mdi:eye-outline'" class="w-4 h-4" />
									</button>
								</div>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">New Password</label>
								<div class="relative">
									<input
										v-model="pwdForm.new_password"
										:type="showNewPwd ? 'text' : 'password'"
										required
										placeholder="Min 6 chars"
										class="w-full pl-3.5 pr-10 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text"
									/>
									<button type="button" @click="showNewPwd = !showNewPwd" class="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100">
										<Icon :name="showNewPwd ? 'mdi:eye-off-outline' : 'mdi:eye-outline'" class="w-4 h-4" />
									</button>
								</div>
							</div>
							<div>
								<label class="block text-[10px] font-bold uppercase tracking-widest text-text opacity-55 mb-1.5">Confirm Password</label>
								<div class="relative">
									<input
										v-model="pwdForm.confirm"
										:type="showConfirmPwd ? 'text' : 'password'"
										required
										placeholder="Repeat password"
										class="w-full pl-3.5 pr-10 py-3 bg-background border border-border/70 rounded-xl text-sm focus:outline-none focus:border-primary text-text"
									/>
									<button type="button" @click="showConfirmPwd = !showConfirmPwd" class="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100">
										<Icon :name="showConfirmPwd ? 'mdi:eye-off-outline' : 'mdi:eye-outline'" class="w-4 h-4" />
									</button>
								</div>
							</div>
						</div>

						<div class="flex justify-end">
							<button
								type="submit"
								:disabled="savingPwd"
								class="px-6 py-2.5 rounded-xl font-bold text-xs tracking-widest uppercase text-white bg-amber-500 hover:bg-amber-600 shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
							>
								<Icon v-if="savingPwd" name="mdi:loading" class="w-4 h-4 animate-spin" />
								<Icon v-else name="mdi:key-change" class="w-4 h-4" />
								Update Password
							</button>
						</div>
					</form>
				</div>
			</div>

			<!-- Right Column: Account Overview + Saved Addresses -->
			<div class="xl:col-span-5 space-y-6">
				<!-- Account & Role Summary Card -->
				<div
					class="bg-card/80 backdrop-blur-2xl border border-border shadow-lg rounded-[2rem] p-6 sm:p-7"
					style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
				>
					<h2 class="text-lg font-bold text-text flex items-center gap-2 border-b border-border/60 pb-3 mb-4">
						<Icon name="mdi:shield-account-outline" class="w-5 h-5 text-primary" />
						Account Details
					</h2>
					<div class="space-y-3 text-sm">
						<div class="flex justify-between gap-3">
							<span class="opacity-60">User ID</span>
							<span class="font-mono font-semibold text-xs">{{ accountMeta.user_id || accountMeta.id || '—' }}</span>
						</div>
						<div class="flex justify-between gap-3">
							<span class="opacity-60">Email / Username</span>
							<span class="font-semibold truncate">{{ profileForm.username || '—' }}</span>
						</div>
						<div class="flex justify-between gap-3">
							<span class="opacity-60">Mobile</span>
							<span class="font-semibold">{{ profileForm.mobile_number || 'Not added' }}</span>
						</div>
						<div class="flex justify-between gap-3">
							<span class="opacity-60">Role</span>
							<span class="font-bold text-primary">{{ roleLabel }}</span>
						</div>
						<template v-if="mode === 'business' && businessProfile">
							<div class="pt-3 mt-3 border-t border-border/50 space-y-2.5">
								<div class="flex justify-between gap-3">
									<span class="opacity-60">Business Name</span>
									<span class="font-bold truncate">{{ businessProfile.business_name || '—' }}</span>
								</div>
								<div class="flex justify-between gap-3">
									<span class="opacity-60">Business ID</span>
									<span class="font-mono text-xs font-semibold">{{ businessProfile.business_id || '—' }}</span>
								</div>
								<div class="flex justify-between gap-3">
									<span class="opacity-60">Subscription</span>
									<span class="font-semibold">{{ businessProfile.subscription_plan || '—' }} ({{ businessProfile.subscription_status || 'ACTIVE' }})</span>
								</div>
							</div>
						</template>
					</div>
				</div>

				<!-- Saved Addresses Card -->
				<div
					class="bg-card/80 backdrop-blur-2xl border border-border shadow-lg rounded-[2rem] p-6 sm:p-7"
					style="background-color: rgb(var(--color-card)); border-color: rgb(var(--color-border))"
				>
					<div class="flex items-center justify-between gap-3 border-b border-border/60 pb-3 mb-4">
						<div>
							<h2 class="text-lg font-bold text-text flex items-center gap-2">
								<Icon name="mdi:map-marker-radius" class="w-5 h-5 text-primary" />
								My Addresses
							</h2>
							<p class="text-xs opacity-60 mt-0.5">Saved delivery & billing locations</p>
						</div>
						<button
							type="button"
							@click="openNewAddress"
							class="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm hover:opacity-90"
						>
							<Icon name="mdi:plus" class="w-4 h-4" />
							Add
						</button>
					</div>

					<div v-if="loadingAddresses" class="space-y-3">
						<div v-for="i in 2" :key="i" class="h-20 rounded-2xl bg-secondary/40 animate-pulse" />
					</div>

					<div v-else-if="addressesList.length === 0" class="text-center py-8">
						<Icon name="mdi:map-marker-off-outline" class="w-10 h-10 mx-auto text-primary opacity-50 mb-2" />
						<p class="text-sm font-semibold text-text/70">No addresses saved</p>
						<p class="text-xs text-text/50 mt-1">Add an address for faster checkout & deliveries.</p>
					</div>

					<div v-else class="space-y-3">
						<div
							v-for="addr in addressesList"
							:key="addr.id"
							class="p-4 rounded-2xl border transition-all"
							:class="addr.is_default ? 'bg-primary/5 border-primary/30' : 'bg-background/60 border-border/60'"
						>
							<div class="flex items-start justify-between gap-2 mb-1.5">
								<div class="flex flex-wrap items-center gap-1.5">
									<span class="text-xs font-bold uppercase tracking-wider text-text/70">
										{{ addr.label || (addr.is_work || addr.is_billing ? 'Business' : 'Home') }}
									</span>
									<span
										v-if="addr.is_home"
										class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-500/15 text-blue-600"
									>
										Home
									</span>
									<span
										v-if="addr.is_work || addr.is_billing"
										class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-indigo-500/15 text-indigo-600"
									>
										Business
									</span>
									<span
										v-if="addr.is_default"
										class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/15 text-emerald-600"
									>
										Default
									</span>
								</div>
								<div class="flex items-center gap-1.5">
									<button
										v-if="!addr.is_default"
										type="button"
										@click="setDefaultAddress(addr)"
										class="text-[11px] font-bold text-primary hover:underline px-2 py-1"
									>
										Set Default
									</button>
									<button
										v-if="!addr.is_used && !addr.has_orders && addr.is_editable !== false"
										type="button"
										@click="openEditAddress(addr)"
										class="p-1.5 rounded-lg hover:bg-primary/10 text-text/70 hover:text-primary"
										title="Edit Address"
									>
										<Icon name="mdi:pencil-outline" class="w-4 h-4" />
									</button>
								</div>
							</div>
							<p class="text-sm font-semibold text-text leading-snug">{{ addr.address_line1 || addr.address_line_1 }}</p>
							<p v-if="addr.address_line2 || addr.address_line_2" class="text-xs opacity-65 mt-0.5">
								{{ addr.address_line2 || addr.address_line_2 }}
							</p>
							<p class="text-xs opacity-70 mt-1">
								{{ addr.city }}, {{ addr.state }} - <span class="font-bold">{{ addr.pincode || addr.zip_code }}</span> ({{ addr.country || 'India' }})
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Add / Edit Address Modal -->
		<div
			v-if="showAddressDialog"
			class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
			@click.self="showAddressDialog = false"
		>
			<div
				class="bg-card border border-border rounded-[2rem] shadow-2xl w-full max-w-lg p-7 relative max-h-[90vh] overflow-y-auto"
				style="background-color: rgb(var(--color-card)); color: rgb(var(--color-text)); border-color: rgb(var(--color-border))"
			>
				<button
					type="button"
					@click="showAddressDialog = false"
					class="absolute right-5 top-5 w-8 h-8 rounded-full bg-secondary/80 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
				>
					<Icon name="mdi:close" class="w-4 h-4" />
				</button>
				<h3 class="text-xl font-extrabold mb-5">{{ editingAddress ? 'Edit Address' : 'Add New Address' }}</h3>
				<form @submit.prevent="saveAddress" class="space-y-4">
					<div>
						<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1.5">Address Line 1 *</label>
						<input
							v-model="addressForm.address_line1"
							type="text"
							required
							maxlength="255"
							placeholder="House, Flat no, Building, Street"
							class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm text-text focus:outline-none focus:border-primary"
						/>
					</div>
					<div>
						<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1.5">Address Line 2 (Optional)</label>
						<input
							v-model="addressForm.address_line2"
							type="text"
							maxlength="255"
							placeholder="Apartment, Colony, Area, Landmark"
							class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm text-text focus:outline-none focus:border-primary"
						/>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<div>
							<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1.5">City *</label>
							<input
								v-model="addressForm.city"
								type="text"
								required
								maxlength="100"
								placeholder="City"
								class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm text-text focus:outline-none focus:border-primary"
							/>
						</div>
						<div>
							<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1.5">State *</label>
							<input
								v-model="addressForm.state"
								type="text"
								required
								maxlength="100"
								placeholder="State"
								class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm text-text focus:outline-none focus:border-primary"
							/>
						</div>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<div>
							<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1.5">Country *</label>
							<input
								v-model="addressForm.country"
								type="text"
								required
								maxlength="100"
								placeholder="India"
								class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm text-text focus:outline-none focus:border-primary"
							/>
						</div>
						<div>
							<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1.5">Pincode *</label>
							<input
								v-model="addressForm.pincode"
								type="text"
								required
								maxlength="6"
								@input="addressForm.pincode = filterDigits(addressForm.pincode, 6)"
								placeholder="6-digit pincode"
								class="w-full px-4 py-3 bg-background border border-border/70 rounded-xl text-sm text-text focus:outline-none focus:border-primary"
							/>
						</div>
					</div>
					<div class="space-y-2.5 pt-1">
						<label class="block text-[10px] font-bold uppercase tracking-widest opacity-60">Address Type &amp; Options</label>
						<div class="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-background/70 border border-border/60">
							<label class="flex items-center gap-2 text-sm font-semibold opacity-85 cursor-pointer">
								<input v-model="addressForm.is_home" type="checkbox" class="w-4 h-4 accent-primary" />
								Home
							</label>
							<label class="flex items-center gap-2 text-sm font-semibold opacity-85 cursor-pointer">
								<input v-model="addressForm.is_work" type="checkbox" class="w-4 h-4 accent-primary" />
								Business
							</label>
							<label class="flex items-center gap-2 text-sm font-semibold opacity-85 cursor-pointer">
								<input v-model="addressForm.is_billing" type="checkbox" class="w-4 h-4 accent-primary" />
								Billing
							</label>
							<label class="flex items-center gap-2 text-sm font-semibold opacity-85 cursor-pointer">
								<input v-model="addressForm.is_default" type="checkbox" class="w-4 h-4 accent-primary" />
								Set as default
							</label>
						</div>
					</div>
					<div class="flex gap-3 pt-4">
						<button type="button" @click="showAddressDialog = false" class="flex-1 py-3 rounded-xl font-bold text-xs uppercase bg-secondary text-text/75">
							Cancel
						</button>
						<button type="submit" :disabled="savingAddress" class="flex-1 py-3 rounded-xl font-bold text-xs uppercase bg-primary text-white disabled:opacity-50 flex items-center justify-center gap-1.5">
							<Icon v-if="savingAddress" name="mdi:loading" class="w-4 h-4 animate-spin" />
							Save Address
						</button>
					</div>
				</form>
			</div>
		</div>

		<!-- Standalone Order Details Modal (used on Admin/Business profiles when no parent handler) -->
		<v-dialog v-model="orderDetailOpen" max-width="640" transition="dialog-bottom-transition">
			<v-card
				v-if="selectedOrder"
				class="rounded-[2rem] border border-border shadow-2xl overflow-hidden"
				style="background-color: rgb(var(--color-card)); color: rgb(var(--color-text))"
			>
				<div class="p-7">
					<div class="flex justify-between items-start border-b border-border/50 pb-4 mb-5">
						<div>
							<p class="text-[10px] uppercase tracking-widest opacity-55 font-bold">Order Summary</p>
							<h3 class="text-2xl font-bold mt-1">#{{ selectedOrder.order_number || selectedOrder.order_id || selectedOrder.id }}</h3>
							<p class="text-xs opacity-65 mt-0.5">{{ formatDate(selectedOrder.created_at) }}</p>
						</div>
						<span class="px-3 py-1 rounded-full text-xs font-bold uppercase" :class="orderStatusBadge(selectedOrder.status)">
							{{ selectedOrder.status }}
						</span>
					</div>

					<div class="space-y-3 max-h-[40vh] overflow-y-auto mb-5">
						<div v-for="(item, idx) in selectedOrder.items || []" :key="item.id || idx" class="flex items-center justify-between gap-3 p-3 rounded-xl bg-background/60 border border-border/40">
							<div class="min-w-0">
								<p class="font-semibold text-sm truncate">{{ item.name || item.product_name_snapshot || `Product #${item.product_id}` }}</p>
								<p class="text-xs opacity-60">Qty: {{ item.quantity }} × ₹{{ Number(item.price || item.price_per_unit || 0).toLocaleString('en-IN') }}</p>
							</div>
							<p class="font-bold text-sm shrink-0">
								₹{{ (Number(item.price || item.price_per_unit || 0) * Number(item.quantity || 1)).toLocaleString('en-IN') }}
							</p>
						</div>
					</div>

					<div class="flex items-center justify-between pt-4 border-t border-border/50">
						<span class="text-xs uppercase font-bold opacity-60">Total</span>
						<span class="text-2xl font-black text-primary">
							₹{{ Number(selectedOrder.total_amount || selectedOrder.total_price || 0).toLocaleString('en-IN') }}
						</span>
					</div>

					<div class="flex gap-3 mt-6">
						<v-btn variant="text" rounded="pill" class="flex-1 text-none" @click="orderDetailOpen = false">Close</v-btn>
						<v-btn
							v-if="selectedOrder.order_id || selectedOrder.id"
							color="primary"
							variant="flat"
							rounded="pill"
							class="flex-1 text-none text-white"
							:to="`/orders/${selectedOrder.order_id || selectedOrder.id}/track`"
						>
							Track Order
						</v-btn>
					</div>
				</div>
			</v-card>
		</v-dialog>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { toast } from 'vue3-toastify'
import dayjs from 'dayjs'
import { useAuthStore } from '~/stores/auth'
import { useProfile } from '~/composables/useProfile'
import { useAdminUsers } from '~/composables/useAdminUsers'
import { useBusinessProfile } from '~/composables/useBusinessProfile'
import { useAddress } from '~/composables/useAddress'
import { useOrders } from '~/composables/useOrders'

const props = withDefaults(
	defineProps<{
		mode?: 'user' | 'business' | 'admin'
		placeholderIcon?: string
		externalProfile?: Record<string, any> | null
		externalAddresses?: any[] | null
		externalOrders?: any[] | null
		externalCartCount?: number | null
		externalWishlistCount?: number | null
	}>(),
	{
		mode: 'user',
		placeholderIcon: 'mdi:account-box-outline',
		externalProfile: null,
		externalAddresses: null,
		externalOrders: null,
		externalCartCount: null,
		externalWishlistCount: null,
	},
)

const emit = defineEmits(['navigate', 'view-order', 'refresh-profile', 'refresh-addresses'])

const authStore = useAuthStore()

const profileForm = ref({
	first_name: authStore.user?.first_name || '',
	last_name: authStore.user?.last_name || '',
	mobile_number: authStore.user?.mobile_number || authStore.user?.phone || '',
	username: authStore.user?.username || authStore.user?.email || '',
	bio: authStore.user?.bio || '',
})
const accountMeta = ref<Record<string, any>>(authStore.user || {})
const businessProfile = ref<any>(authStore.businessProfile || null)
const loadingBusiness = ref(false)
const savingBusiness = ref(false)
const canEditBusinessProfile = computed(() => props.mode === 'business' && authStore.role === 'BUSINESS_OWNER')

const businessForm = ref({
	business_name: '',
	business_type: 'ECOMMERCE',
	email: '',
	mobile_number: '',
	website: '',
	registration_number: '',
	tax_id: '',
	address: {
		address_id: '',
		address_line_1: '',
		address_line_2: '',
		landmark: '',
		city: '',
		state: '',
		country: 'India',
		zip_code: '',
		latitude: null as number | null,
		longitude: null as number | null,
		is_default: true,
		is_billing: true,
		is_home: false,
		is_work: true,
	},
})

const { fetchCityState } = usePincode()
watch(
	() => businessForm.value.address.zip_code,
	async (newVal) => {
		if (!canEditBusinessProfile.value) return
		if (newVal && newVal.length === 6) {
			const details = await fetchCityState(newVal)
			if (details) {
				businessForm.value.address.city = details.city
				businessForm.value.address.state = details.state
				if (!businessForm.value.address.address_line_1) businessForm.value.address.address_line_1 = details.address_1
				if (!businessForm.value.address.address_line_2) businessForm.value.address.address_line_2 = details.address_2
			}
		}
	},
)

const internalAddresses = ref<any[]>([])
const internalOrders = ref<any[]>([])
const loadingAddresses = ref(false)
const loadingOrders = ref(false)

const savingProfile = ref(false)
const savingPwd = ref(false)
const showCurrentPwd = ref(false)
const showNewPwd = ref(false)
const showConfirmPwd = ref(false)
const pwdForm = ref({ current: '', new_password: '', confirm: '' })

const showSessionsSection = ref(false)
const showAllOrders = ref(false)

const showAddressDialog = ref(false)
const editingAddress = ref<any>(null)
const savingAddress = ref(false)
const addressForm = ref({
	address_line1: '',
	address_line2: '',
	city: '',
	state: '',
	country: 'India',
	pincode: '',
	is_default: false,
	is_home: true,
	is_work: false,
	is_billing: false,
	label: '',
	latitude: null as number | null,
	longitude: null as number | null,
})

const orderDetailOpen = ref(false)
const selectedOrder = ref<any>(null)

const addressesList = computed(() => (props.externalAddresses !== null ? props.externalAddresses : internalAddresses.value))
const ordersList = computed(() => (props.externalOrders !== null ? props.externalOrders : internalOrders.value))
const displayedOrders = computed(() => (showAllOrders.value ? ordersList.value : ordersList.value.slice(0, 3)))
const latestOrder = computed(() => ordersList.value[0] || null)
const defaultAddress = computed(() => addressesList.value.find((a) => a.is_default) || addressesList.value[0] || null)
const cartTotal = computed(() => props.externalCartCount ?? 0)
const wishlistTotal = computed(() => props.externalWishlistCount ?? 0)

const totalOrderSpend = computed(() =>
	ordersList.value.reduce((sum, ord) => sum + Number(ord.total_amount || ord.total_price || 0), 0),
)

const fullName = computed(() => {
	const name = [profileForm.value.first_name, profileForm.value.last_name].filter(Boolean).join(' ').trim()
	return name || profileForm.value.username?.split('@')[0] || 'My Profile'
})

const roleLabel = computed(() => (authStore.role || accountMeta.value?.user_type || 'USER').replace(/_/g, ' '))

const memberSince = computed(() => {
	const created = accountMeta.value?.created_at || authStore.user?.created_at
	return created ? dayjs(created).format('MMM YYYY') : ''
})

const filterDigits = (val: string, maxLen: number) => (val ? String(val).replace(/\D/g, '').slice(0, maxLen) : '')
const formatDate = (d: string) => (d ? dayjs(d).format('MMM D, YYYY') : '—')

const orderStatusBadge = (status?: string) => {
	const s = String(status || '').toUpperCase()
	const map: Record<string, string> = {
		DELIVERED: 'bg-emerald-500/15 text-emerald-600',
		COMPLETED: 'bg-emerald-500/15 text-emerald-600',
		SHIPPED: 'bg-blue-500/15 text-blue-600',
		ACCEPTED: 'bg-indigo-500/15 text-indigo-600',
		PROCESSING: 'bg-indigo-500/15 text-indigo-600',
		PENDING: 'bg-amber-500/15 text-amber-600',
		CANCELLED: 'bg-red-500/15 text-red-600',
		CANCELED: 'bg-red-500/15 text-red-600',
	}
	return map[s] || 'bg-secondary text-text/70'
}

watch(
	() => props.externalProfile,
	(val) => {
		if (!val) return
		Object.assign(profileForm.value, {
			first_name: val.first_name || '',
			last_name: val.last_name || '',
			mobile_number: val.mobile_number || val.phone || '',
			username: val.username || authStore.user?.username || '',
			bio: val.bio || '',
		})
	},
	{ immediate: true, deep: true },
)

const applyUserResponse = (data: any) => {
	if (!data) return
	accountMeta.value = { ...accountMeta.value, ...data }
	Object.assign(profileForm.value, {
		first_name: data.first_name || '',
		last_name: data.last_name || '',
		mobile_number: data.mobile_number || data.phone || '',
		username: data.username || data.email || '',
		bio: data.bio || '',
	})
	authStore.addUser({ ...authStore.user, ...data })
}

const loadProfile = async () => {
	try {
		if (props.mode === 'admin') {
			try {
				const { getAdminMe } = useAdminUsers()
				const res = await getAdminMe()
				if (res?.data) {
					applyUserResponse(res.data)
					return
				}
			} catch {
				// Fall back to /api/auth/me if /api/admin/me fails
			}
		}
		const { getAuthMe } = useProfile()
		const res = await getAuthMe()
		if (res?.data) {
			applyUserResponse(res.data)
		}
	} catch {
		// Non-critical if store already populated
	}
}

const loadAddresses = async () => {
	loadingAddresses.value = true
	try {
		const { getAddresses } = useAddress()
		const res = await getAddresses()
		internalAddresses.value = res?.data || []
	} catch {
		internalAddresses.value = []
	} finally {
		loadingAddresses.value = false
	}
}

const loadOrders = async () => {
	loadingOrders.value = true
	try {
		const { getOrders } = useOrders()
		const res = await getOrders({ page: 1, per_page: 10 })
		const raw = Array.isArray(res?.data) ? res.data : res?.data?.items || []
		internalOrders.value = raw.map((order: any) => ({
			...order,
			order_number: order.order_number || order.order_id || `ord_${order.id}`,
			items: (order.items || order.order_items || []).map((item: any) => ({
				...item,
				price: item.price || item.price_per_unit || 0,
				name: item.product_name_snapshot || item.product?.product_name || item.name || `Product #${item.product_id}`,
			})),
			total_amount: order.total_price || order.total_amount || 0,
		}))
	} catch {
		internalOrders.value = []
	} finally {
		loadingOrders.value = false
	}
}

const syncBusinessForm = (bizData: any) => {
	if (!bizData) return
	businessProfile.value = bizData
	businessForm.value = {
		business_name: bizData.business_name || '',
		business_type: bizData.business_type || 'ECOMMERCE',
		email: bizData.email || '',
		mobile_number: bizData.mobile_number || bizData.phone || '',
		website: bizData.website || '',
		registration_number: bizData.registration_number || '',
		tax_id: bizData.tax_id || '',
		address: {
			address_id: bizData.address?.address_id || '',
			address_line_1: bizData.address?.address_line_1 || '',
			address_line_2: bizData.address?.address_line_2 || '',
			landmark: bizData.address?.landmark || '',
			city: bizData.address?.city || '',
			state: bizData.address?.state || '',
			country: bizData.address?.country || 'India',
			zip_code: bizData.address?.zip_code || '',
			latitude: bizData.address?.latitude ?? null,
			longitude: bizData.address?.longitude ?? null,
			is_default: bizData.address?.is_default ?? true,
			is_billing: bizData.address?.is_billing ?? true,
			is_home: bizData.address?.is_home ?? false,
			is_work: bizData.address?.is_work ?? true,
		},
	}
}

const loadBusinessDetails = async (forceRefresh = false) => {
	if (props.mode !== 'business') return
	if (!forceRefresh && authStore.businessProfile) {
		syncBusinessForm(authStore.businessProfile)
		return
	}
	loadingBusiness.value = true
	try {
		const { getProfile } = useBusinessProfile()
		const res = await getProfile()
		const bizData = res?.data?.[0] || res?.data || res || null
		authStore.setBusinessProfile(bizData)
		syncBusinessForm(bizData)
	} catch {
		if (!authStore.businessProfile) businessProfile.value = null
	} finally {
		loadingBusiness.value = false
	}
}

const saveBusinessProfile = async () => {
	if (!canEditBusinessProfile.value) return
	savingBusiness.value = true
	try {
		const { updateProfile } = useBusinessProfile()
		const payload = {
			business_name: businessForm.value.business_name.trim(),
			business_type: businessForm.value.business_type,
			email: businessForm.value.email ? businessForm.value.email.trim() : null,
			mobile_number: businessForm.value.mobile_number ? businessForm.value.mobile_number.trim() : null,
			website: businessForm.value.website ? businessForm.value.website.trim() : null,
			registration_number: businessForm.value.registration_number ? businessForm.value.registration_number.trim() : null,
			tax_id: businessForm.value.tax_id ? businessForm.value.tax_id.trim() : null,
			address: {
				address_line_1: businessForm.value.address.address_line_1.trim(),
				address_line_2: businessForm.value.address.address_line_2 ? businessForm.value.address.address_line_2.trim() : null,
				landmark: businessForm.value.address.landmark ? businessForm.value.address.landmark.trim() : null,
				city: businessForm.value.address.city.trim(),
				state: businessForm.value.address.state.trim(),
				country: businessForm.value.address.country.trim(),
				zip_code: businessForm.value.address.zip_code.trim(),
				latitude: businessForm.value.address.latitude,
				longitude: businessForm.value.address.longitude,
				is_default: businessForm.value.address.is_default,
				is_billing: businessForm.value.address.is_billing,
				is_home: businessForm.value.address.is_home,
				is_work: businessForm.value.address.is_work,
			},
		}
		const res = await updateProfile(payload)
		const serverData = res?.data?.[0] || (res?.data && typeof res.data === 'object' && res.data.business_name ? res.data : null)
		const updated = { ...(businessProfile.value || {}), ...payload, ...(serverData || {}) }
		authStore.setBusinessProfile(updated)
		syncBusinessForm(updated)
		toast.success('Business Profile updated successfully!')
	} catch {
		toast.error('Failed to update Business Profile')
	} finally {
		savingBusiness.value = false
	}
}

const saveProfile = async () => {
	if (!profileForm.value.first_name?.trim() || !profileForm.value.last_name?.trim()) {
		return toast.error('First and Last name are required')
	}
	if (profileForm.value.mobile_number && profileForm.value.mobile_number.length !== 10) {
		return toast.error('Mobile number must be exactly 10 digits')
	}
	savingProfile.value = true
	try {
		const payload = {
			first_name: profileForm.value.first_name,
			last_name: profileForm.value.last_name,
			mobile_number: profileForm.value.mobile_number,
			bio: profileForm.value.bio,
		}
		if (props.mode === 'admin') {
			const { updateAdminMe } = useAdminUsers()
			await updateAdminMe(payload)
		} else {
			const { updateMe } = useProfile()
			await updateMe(payload)
		}
		if (props.externalProfile) {
			emit('refresh-profile')
		} else {
			await loadProfile()
		}
		toast.success('Profile updated successfully!')
	} catch {
		toast.error('Failed to update profile')
	} finally {
		savingProfile.value = false
	}
}

const changePassword = async () => {
	if (!pwdForm.value.current || !pwdForm.value.new_password) {
		return toast.error('Fill in all password fields')
	}
	if (pwdForm.value.new_password.length < 6) {
		return toast.error('Password must be at least 6 characters')
	}
	if (pwdForm.value.new_password !== pwdForm.value.confirm) {
		return toast.error('Passwords do not match')
	}
	savingPwd.value = true
	try {
		const payload = { current_password: pwdForm.value.current, new_password: pwdForm.value.new_password }
		if (props.mode === 'admin') {
			const { updateAdminMe } = useAdminUsers()
			await updateAdminMe(payload)
		} else {
			const { updateMe } = useProfile()
			await updateMe(payload)
		}
		toast.success('Password changed!')
		pwdForm.value = { current: '', new_password: '', confirm: '' }
	} catch {
		toast.error('Failed to change password')
	} finally {
		savingPwd.value = false
	}
}

const openNewAddress = () => {
	editingAddress.value = null
	addressForm.value = {
		address_line1: '',
		address_line2: '',
		city: '',
		state: '',
		country: 'India',
		pincode: '',
		is_default: false,
		is_home: props.mode !== 'business',
		is_work: props.mode === 'business',
		is_billing: false,
		label: '',
		latitude: null,
		longitude: null,
	}
	showAddressDialog.value = true
}

const openEditAddress = (addr: any) => {
	editingAddress.value = addr
	const hasTypeFlags = addr.is_home !== undefined || addr.is_work !== undefined || addr.is_billing !== undefined
	Object.assign(addressForm.value, {
		address_line1: addr.address_line1 || addr.address_line_1 || '',
		address_line2: addr.address_line2 || addr.address_line_2 || '',
		city: addr.city || '',
		state: addr.state || '',
		country: addr.country || 'India',
		pincode: addr.pincode || addr.zip_code || '',
		is_default: !!addr.is_default,
		is_home: hasTypeFlags ? !!addr.is_home : addr.label !== 'Business',
		is_work: hasTypeFlags ? !!addr.is_work : addr.label === 'Business',
		is_billing: !!addr.is_billing,
		label: addr.label || '',
		latitude: addr.latitude ?? null,
		longitude: addr.longitude ?? null,
	})
	showAddressDialog.value = true
}

const refreshAddressList = () => {
	if (props.externalAddresses !== null) {
		emit('refresh-addresses')
	} else {
		loadAddresses()
	}
}

const setDefaultAddress = async (addr: any) => {
	try {
		const { updateAddress } = useAddress()
		await updateAddress({ ...addr, is_default: true })
		toast.success('Default address updated')
		refreshAddressList()
	} catch {
		toast.error('Failed to set default address')
	}
}

const saveAddress = async () => {
	if (!addressForm.value.address_line1?.trim()) return toast.error('Address Line 1 is required')
	if (!addressForm.value.city?.trim() || !addressForm.value.state?.trim()) {
		return toast.error('City and State are required')
	}
	if (!addressForm.value.pincode || addressForm.value.pincode.length !== 6) {
		return toast.error('Pincode must be exactly 6 digits')
	}
	savingAddress.value = true
	try {
		const { addAddress, updateAddress } = useAddress()
		const resolvedLabel =
			addressForm.value.is_work || addressForm.value.is_billing
				? (addressForm.value.is_home ? (addressForm.value.label || 'Home') : 'Business')
				: 'Home'
		const payload = { ...addressForm.value, label: resolvedLabel }
		if (editingAddress.value) {
			await updateAddress(payload)
		} else {
			const hasExistingDefaultOrBilling = addressesList.value.some((a) => a.is_default || a.is_billing)
			if (hasExistingDefaultOrBilling && (payload.is_default || payload.is_billing)) {
				await addAddress({ ...payload, is_default: false, is_billing: false })
				await updateAddress(payload)
			} else {
				await addAddress(payload)
			}
		}
		toast.success('Address saved!')
		showAddressDialog.value = false
		editingAddress.value = null
		refreshAddressList()
	} catch {
		toast.error('Failed to save address')
	} finally {
		savingAddress.value = false
	}
}

const handleViewOrder = (order: any) => {
	if (props.mode === 'user') {
		emit('view-order', order)
	} else {
		selectedOrder.value = order
		orderDetailOpen.value = true
	}
}

onMounted(() => {
	if (!props.externalProfile) loadProfile()
	if (props.externalAddresses === null) loadAddresses()
	if (props.externalOrders === null) loadOrders()
	if (props.mode === 'business') loadBusinessDetails()
})
</script>
