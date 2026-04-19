import { error, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { bottles, bottleMovements } from '$lib/server/db/schema';
import { BottleMovement } from '$lib/shared/enums/BottleMovement';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name') as string;
		const barcode = data.get('barcode') as string;
		const volumeStr = data.get('volume') as string;
		const description = data.get('description') as string;

		if (!name || !barcode || !volumeStr) {
			return error(400, 'Name, Barcode und Volumen sind erforderlich');
		}

		try {
			const volume = parseInt(volumeStr, 10);
			const [insertedBottle] = await db
				.insert(bottles)
				.values({
					name,
					barcode,
					volume,
					description: description || null
				})
				.returning();

			// Initiales Movement eintragen: Gekauft
			await db.insert(bottleMovements).values({
				bottleId: insertedBottle.id,
				movement: BottleMovement.BOUGHT,
				date: Date.now(),
				note: 'Initiale Flaschenerfassung'
			});

			throw redirect(303, `/bottles`);
		} catch (e) {
			if (e instanceof Error && e.message.includes('UNIQUE constraint failed')) {
				return error(400, 'Eine Flasche mit diesem Barcode existiert bereits.');
			}
			if (e instanceof Response) {
				throw e; // Reroute the throw redirect
			}
			console.error(e);
			return error(500, 'Fehler beim Erstellen der Flasche');
		}
	}
};
