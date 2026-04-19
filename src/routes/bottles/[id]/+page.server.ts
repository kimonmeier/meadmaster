import { error, fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { bottles, bottleMovements, batches, person } from '$lib/server/db/schema';
import { BottleMovement } from '$lib/shared/enums/BottleMovement';
import { eq, desc } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const bottleId = Number.parseInt(params.id);

	const [bottle] = await db.select().from(bottles).where(eq(bottles.id, bottleId)).limit(1);

	if (!bottle) {
		throw error(404, 'Flasche nicht gefunden');
	}

	const movements = await db
		.select({
			id: bottleMovements.id,
			movement: bottleMovements.movement,
			date: bottleMovements.date,
			note: bottleMovements.note,
			batchName: batches.name,
			personName: person.name
		})
		.from(bottleMovements)
		.leftJoin(batches, eq(bottleMovements.batchId, batches.id))
		.leftJoin(person, eq(bottleMovements.person, person.id))
		.where(eq(bottleMovements.bottleId, bottleId))
		.orderBy(desc(bottleMovements.date));

	const allBatches = await db.select().from(batches);
	const allPersons = await db.select().from(person);

	return {
		bottle,
		movements,
		allBatches,
		allPersons
	};
};

export const actions: Actions = {
	addMovement: async ({ request, params }) => {
		const bottleId = Number.parseInt(params.id);
		const data = await request.formData();

		console.log('Received form data:', {
			movement: data.get('movement'),
			date: data.get('date'),
			bottle: BottleMovement[data.get('movement') as keyof typeof BottleMovement]
		});

		const movementStr = data.get('movement') as string;
		const dateStr = data.get('date') as string;
		const noteStr = data.get('note') as string;
		const batchIdStr = data.get('batchId') as string;
		const personIdStr = data.get('personId') as string;

		if (!movementStr || !dateStr) {
			return fail(400, {
				error: 'Aktion und Datum sind erforderlich.',
				movement: movementStr,
				date: dateStr,
				note: noteStr,
				batchId: batchIdStr,
				personId: personIdStr
			});
		}

		try {
			await db.insert(bottleMovements).values({
				movement: movementStr,
				date: new Date(dateStr).getTime(),
				note: noteStr || null,
				batchId: batchIdStr || null,
				person: personIdStr || null,
				bottleId
			});

			return { success: true };
		} catch (e) {
			console.error('Failed to insert bottle movement', e);
			return fail(500, { error: 'Verbuchung konnte nicht gespeichert werden.' });
		}
	},
	delete: async ({ params }) => {
		const bottleId = Number.parseInt(params.id);

		if (isNaN(bottleId)) {
			return fail(400, { error: 'Ungültige Flaschen-ID' });
		}

		try {
			await db.delete(bottleMovements).where(eq(bottleMovements.bottleId, bottleId));
			await db.delete(bottles).where(eq(bottles.id, bottleId));

			// eslint-disable-next-line @typescript-eslint/no-unused-vars
		} catch (e) {
			return fail(500, { error: 'Fehler beim Löschen der Flasche.' });
		}

		throw redirect(303, '/bottles');
	}
};
