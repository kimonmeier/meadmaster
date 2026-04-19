<script lang="ts">
	import Logo from '$lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { m } from '$lib/paraglide/messages.js';
</script>

<div class="navbar">
	<div class="navbar-start">
		<img src={Logo} alt={m.logo_alt()} class="mr-2 h-6" />
		<h1 class="text-sm font-bold">{m.navbar_brand_utility()}</h1>
	</div>
	<div class="navbar-end">
		<div class="dropdown dropdown-end">
			<div tabindex="0" role="button" class="btn btn-circle btn-ghost">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M4 6h16M4 12h16M4 18h7"
					/>
				</svg>
			</div>
			<ul
				tabindex="-1"
				class="dropdown-content menu z-1 mt-3 w-52 menu-sm rounded-box bg-base-200 p-2 shadow"
			>
				<li><a href={resolve('/')} data-sveltekit-preload-data>Home</a></li>
			</ul>
		</div>
	</div>
</div>
