<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { authClient } from '$lib/client/auth/auth-client';
	import { m } from '$lib/paraglide/messages.js';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form?: ActionData } = $props();

	let addPasskeyError = $state('');
	let addPasskeySuccess = $state('');
	let addPasskeyLoading = $state(false);

	const resetPasskeyStatus = () => {
		addPasskeyError = '';
		addPasskeySuccess = '';
	};
	const withPasskeyLoading = async (action: () => Promise<void>) => {
		addPasskeyLoading = true;
		try {
			await action();
		} finally {
			addPasskeyLoading = false;
		}
	};

	const handleAddPasskey = async () => {
		resetPasskeyStatus();

		await withPasskeyLoading(async () => {
			const result = await authClient.passkey.addPasskey({
				name: `${data.user.name}'s device`
			});

			if (result.error) {
				addPasskeyError = String(result.error.message ?? m.profile_error_register_passkey());
				return;
			}

			addPasskeySuccess = m.profile_passkey_added_success();
			await invalidateAll();
		});
	};
</script>

<div class="mx-auto w-full max-w-3xl grow px-4 py-10">
	<div class="mb-6 flex items-center justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold">{m.profile_title()}</h1>
			<p class="mt-1 text-sm opacity-70">{m.profile_subtitle()}</p>
		</div>
		<a href={resolve('/auth/logout')} class="btn btn-outline">{m.nav_logout()}</a>
	</div>

	<div class="grid gap-6">
		<section class="card bg-base-200 shadow">
			<div class="card-body">
				<h2 class="card-title">{m.profile_details_title()}</h2>
				<fieldset class="fieldset">
					<legend class="fieldset-legend">{m.profile_email()}</legend>
					<input
						type="email"
						name="email"
						value={data.user.email}
						disabled
						class="input-bordered input w-full cursor-not-allowed bg-base-300"
					/>
				</fieldset>

				{#if form?.section === 'profile' && form?.success}
					<div class="alert alert-success">{form.success}</div>
				{/if}

				<form method="POST" action="?/updateProfile" class="space-y-4">
					<fieldset class="fieldset">
						<legend class="fieldset-legend">{m.profile_display_name()}</legend>
						<input
							type="text"
							name="name"
							value={data.user.name}
							required
							class="input-bordered input w-full"
						/>
					</fieldset>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">{m.profile_image_url_optional()}</legend>
						<input
							type="url"
							name="image"
							value={data.user.image ?? ''}
							placeholder={m.profile_image_url_placeholder()}
							class="input-bordered input w-full"
						/>
					</fieldset>

					<button type="submit" class="btn btn-primary">{m.profile_save_profile()}</button>
				</form>
			</div>
		</section>

		<section class="card bg-base-200 shadow">
			<div class="card-body">
				<h2 class="card-title">{m.profile_change_password_title()}</h2>

				{#if form?.section === 'password' && form?.success}
					<div class="alert alert-success">{form.success}</div>
				{/if}

				<form method="POST" action="?/changePassword" class="space-y-4">
					<fieldset class="fieldset">
						<legend class="fieldset-legend">{m.profile_current_password()}</legend>
						<input
							type="password"
							name="currentPassword"
							required
							class="input-bordered input w-full"
						/>
					</fieldset>

					<fieldset class="fieldset">
						<legend class="fieldset-legend">{m.profile_new_password()}</legend>
						<input
							type="password"
							name="newPassword"
							required
							minlength="8"
							class="input-bordered input w-full"
						/>
					</fieldset>

					<button type="submit" class="btn btn-primary">{m.profile_update_password()}</button>
				</form>
			</div>
		</section>

		<section class="card bg-base-200 shadow">
			<div class="card-body gap-4">
				<h2 class="card-title">{m.profile_passkeys_title()}</h2>

				{#if form?.section === 'passkey' && form?.success}
					<div class="alert alert-success">{form.success}</div>
				{/if}
				{#if addPasskeyError}
					<div class="alert alert-error">{addPasskeyError}</div>
				{/if}
				{#if addPasskeySuccess}
					<div class="alert alert-success">{addPasskeySuccess}</div>
				{/if}

				<div class="flex flex-wrap gap-2">
					<button
						type="button"
						onclick={handleAddPasskey}
						class="btn btn-primary"
						disabled={addPasskeyLoading}
					>
						{addPasskeyLoading ? m.profile_adding_passkey() : m.profile_add_passkey()}
					</button>
				</div>

				{#if data.passkeys.length === 0}
					<p class="text-sm opacity-70">{m.profile_no_passkeys()}</p>
				{:else}
					<ul class="space-y-3">
						{#each data.passkeys as passkey (passkey.id)}
							<li class="flex items-center justify-between rounded-lg border border-base-300 p-3">
								<div>
									<p class="font-medium">{passkey.name || m.profile_unnamed_passkey()}</p>
									{#if passkey.createdAt}
										<p class="text-xs opacity-70">
											{m.profile_added_at({ date: new Date(passkey.createdAt).toLocaleString() })}
										</p>
									{/if}
								</div>
								<form method="POST" action="?/deletePasskey">
									<input type="hidden" name="id" value={passkey.id} />
									<button type="submit" class="btn btn-sm btn-error">{m.common_delete()}</button>
								</form>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</section>
	</div>
</div>
