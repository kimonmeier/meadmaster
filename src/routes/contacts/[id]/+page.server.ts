import { error, redirect, fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { person, personWishes, personAddress, bottleMovements } from '$lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const personId = parseInt(params.id, 10);

	if (isNaN(personId)) {
		error(400, 'Ungültige Kontakt-ID');
	}

	const contactData = await db.select().from(person).where(eq(person.id, personId)).limit(1);

	if (!contactData || contactData.length === 0) {
		error(404, 'Kontakt nicht gefunden');
	}

	const addresses = await db
		.select()
		.from(personAddress)
		.where(eq(personAddress.personId, personId))
		.orderBy(desc(personAddress.active));

	const wishes = await db
		.select()
		.from(personWishes)
		.where(eq(personWishes.personId, personId))
		.orderBy(desc(personWishes.id));

	return {
		contact: contactData[0],
		addresses,
		wishes
	};
};

export const actions: Actions = {
	addWish: async ({ params, request }) => {
		const personId = parseInt(params.id, 10);
		const data = await request.formData();
		const description = data.get('description') as string;

		if (!description) {
			return error(400, 'Wunschbeschreibung darf nicht leer sein');
		}

		await db.insert(personWishes).values({
			personId,
			note: description,
			date: Date.now()
		});

		return { success: true };
	},
	toggleWish: async ({ request }) => {
		const data = await request.formData();
		const wishId = parseInt(data.get('wishId') as string, 10);

		if (isNaN(wishId)) {
			return error(400, 'Ungültige Wunsch-ID');
		}

		await db.delete(personWishes).where(eq(personWishes.id, wishId));

		return { success: true };
	},
	delete: async ({ params }) => {
		const personId = parseInt(params.id, 10);
		if (isNaN(personId)) {
			return fail(400, { error: 'Ungültige Kontakt-ID' });
		}

		// Überprüfen, ob die Person an Flaschen gebunden ist (Historie)
		const existingMovements = await db
			.select()
			.from(bottleMovements)
			.where(eq(bottleMovements.person, personId))
			.limit(1);
		if (existingMovements.length > 0) {
			return fail(400, {
				error:
					'Kontakt kann nicht gelöscht werden, da dieser Person bereits Flaschen zugewiesen wurden.'
			});
		}

		try {
			await db.delete(personWishes).where(eq(personWishes.personId, personId));
			await db.delete(personAddress).where(eq(personAddress.personId, personId));
			await db.delete(person).where(eq(person.id, personId));

			// eslint-disable-next-line @typescript-eslint/no-unused-vars
		} catch (e) {
			return fail(500, { error: 'Fehler beim Löschen des Kontakts.' });
		}

		throw redirect(303, '/contacts');
	}
};
