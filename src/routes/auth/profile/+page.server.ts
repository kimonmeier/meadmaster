import { redirect } from '@sveltejs/kit';
import { fail } from 'assert/strict';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';

type ProfileActionSection = 'profile' | 'password' | 'passkey' | 'apikey' | 'token';

const requireUserOrRedirect = (user: App.Locals['user']) => {
	if (!user) {
		throw redirect(303, '/auth/login');
	}

	return user;
};

const readFormString = (formData: FormData, key: string): string =>
	String(formData.get(key) ?? '').trim();

const actionFailure = (status: 400 | 404, section: ProfileActionSection, error: string) =>
	fail(status, { section, error });

const actionSuccess = (section: ProfileActionSection, success: string) => ({ section, success });

const getErrorMessage = (error: unknown): string => {
	if (error instanceof Error && error.message) {
		return error.message;
	}

	return 'Action failed. Please try again.';
};

export const load: PageServerLoad = async ({ locals, request }) => {
	const user = requireUserOrRedirect(locals.user);

	let passkeys: Array<{ id: string; name?: string | null; createdAt?: Date | null }>;

	try {
		passkeys = await auth.api.listPasskeys({ headers: request.headers });
	} catch {
		passkeys = [];
	}

	return {
		user,
		passkeys
	};
};

export const actions: Actions = {
	updateProfile: async ({ request }) => {
		const formData = await request.formData();
		const name = readFormString(formData, 'name');
		const image = readFormString(formData, 'image');

		if (!name) {
			return actionFailure(400, 'profile', 'Name is required.');
		}

		try {
			await auth.api.updateUser({
				headers: request.headers,
				body: {
					name,
					image: image || undefined
				}
			});
		} catch (error) {
			return actionFailure(400, 'profile', getErrorMessage(error));
		}

		return actionSuccess('profile', 'Profile updated successfully.');
	},

	changePassword: async ({ request }) => {
		const formData = await request.formData();
		const currentPassword = readFormString(formData, 'currentPassword');
		const newPassword = readFormString(formData, 'newPassword');

		if (!currentPassword || !newPassword) {
			return actionFailure(400, 'password', 'Current and new password are required.');
		}

		if (newPassword.length < 8) {
			return actionFailure(400, 'password', 'New password must be at least 8 characters long.');
		}

		try {
			await auth.api.changePassword({
				headers: request.headers,
				body: {
					currentPassword,
					newPassword
				}
			});
		} catch (error) {
			return actionFailure(400, 'password', getErrorMessage(error));
		}

		return actionSuccess('password', 'Password updated successfully.');
	},

	deletePasskey: async ({ request }) => {
		const formData = await request.formData();
		const id = readFormString(formData, 'id');

		if (!id) {
			return actionFailure(400, 'passkey', 'Passkey id is missing.');
		}

		try {
			await auth.api.deletePasskey({
				headers: request.headers,
				body: { id }
			});
		} catch (error) {
			return actionFailure(400, 'passkey', getErrorMessage(error));
		}

		return actionSuccess('passkey', 'Passkey removed.');
	}
};
