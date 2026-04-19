import { error, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { person, personAddress } from '$lib/server/db/schema';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name') as string;
		const email = (data.get('email') as string) || `no-email-${Date.now()}@example.com`; // Unique fallback
		const phone = data.get('phone') as string;

		// Address Optional Fields
		const street = data.get('street') as string;
		const city = data.get('city') as string;
		const zipCodeStr = data.get('zipCode') as string;

		if (!name) {
			return error(400, 'Name ist erforderlich');
		}

		try {
			const [insertedPerson] = await db
				.insert(person)
				.values({
					name,
					email,
					phone: phone || null
				})
				.returning();

			// Insert address if partially provided
			if (street || city || zipCodeStr) {
				const zipCode = parseInt(zipCodeStr, 10);
				await db.insert(personAddress).values({
					personId: insertedPerson.id,
					street: street || 'Unbekannte Straße',
					city: city || 'Unbekannte Stadt',
					zipCode: isNaN(zipCode) ? 0 : zipCode,
					active: true
				});
			}

			throw redirect(303, `/contacts/${insertedPerson.id}`);
		} catch (e) {
			if (e instanceof Error && e.message.includes('UNIQUE constraint failed')) {
				return error(400, 'Ein Kontakt mit dieser E-Mail existiert bereits.');
			}
			if (e instanceof Response) {
				throw e; // Reroute the throw redirect
			}
			console.error(e);
			return error(500, 'Fehler beim Erstellen des Kontakts');
		}
	}
};
