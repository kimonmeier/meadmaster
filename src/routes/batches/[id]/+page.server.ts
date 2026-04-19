import { error, redirect, fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import {
	batches,
	recipe,
	vessels,
	batchNotes,
	batchTransfers,
	bottleMovements,
	bottles
} from '$lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';
import { BatchState } from '$lib/shared/enums/BatchState';
import { BottleMovement } from '$lib/shared/enums/BottleMovement';

export const prerender = false;
export const ssr = false;

export const load: PageServerLoad = async ({ params }) => {
	const batchId = parseInt(params.id, 10);

	if (isNaN(batchId)) {
		error(400, 'Ungültige Ansatz-ID');
	}

	const batchData = await db
		.select({
			id: batches.id,
			name: batches.name,
			description: batches.description,
			startDate: batches.startDate,
			endDate: batches.endDate,
			state: batches.state,
			recipeName: recipe.name,
			recipeId: recipe.id,
			vesselName: vessels.name
		})
		.from(batches)
		.leftJoin(recipe, eq(batches.recipeId, recipe.id))
		.leftJoin(vessels, eq(batches.vesselId, vessels.id))
		.where(eq(batches.id, batchId))
		.limit(1);

	if (!batchData || batchData.length === 0) {
		error(404, 'Ansatz nicht gefunden');
	}

	const notes = await db
		.select()
		.from(batchNotes)
		.where(eq(batchNotes.batchId, batchId))
		.orderBy(batchNotes.date);

	const transfers = await db
		.select()
		.from(batchTransfers)
		.where(eq(batchTransfers.batchId, batchId))
		.orderBy(batchTransfers.date);

	// Get all bottles and find empty ones
	const allBottles = await db.select().from(bottles);
	const allMovements = await db.select().from(bottleMovements).orderBy(desc(bottleMovements.date));
	const bottleStatus = new Map();
	for (const m of allMovements) {
		if (!bottleStatus.has(m.bottleId)) bottleStatus.set(m.bottleId, m.movement);
	}
	const emptyBottles = allBottles.filter((b) => {
		const status = bottleStatus.get(b.id);
		return (
			!status ||
			status === BottleMovement.BOUGHT ||
			status === BottleMovement.GOT_BACK ||
			status === BottleMovement.DRUNK
		);
	});

	// Get all vessels available for transfer
	const allVessels = await db.select().from(vessels).orderBy(vessels.name);

	return {
		batch: batchData[0],
		notes,
		transfers,
		emptyBottles,
		vessels: allVessels
	};
};

export const actions: Actions = {
	addNote: async ({ params, request }) => {
		const batchId = parseInt(params.id, 10);
		const data = await request.formData();
		const note = (data.get('note') as string) || '';
		const alcoholStr = data.get('alcohol') as string;
		const acidityStr = data.get('acidity') as string;

		if (!note.trim() && !alcoholStr && !acidityStr) {
			return fail(400, { error: 'Bitte Notiz oder Messwerte angeben' });
		}

		await db.insert(batchNotes).values({
			batchId,
			note,
			alcohol: alcoholStr ? parseFloat(alcoholStr) : null,
			acidity: acidityStr ? parseFloat(acidityStr) : null,
			date: Date.now()
		});

		return { success: true };
	},
	transferBatch: async ({ params, request }) => {
		const batchId = parseInt(params.id, 10);
		const data = await request.formData();
		let containerName = data.get('containerName') as string;
		const nextState = parseInt(data.get('nextState') as string, 10) as BatchState;
		const note = data.get('note') as string;
		const vesselIdStr = data.get('vesselId') as string;

		// Current state reading
		const currentBatch = await db
			.select({ state: batches.state, vesselId: batches.vesselId })
			.from(batches)
			.where(eq(batches.id, batchId))
			.limit(1);
		if (!currentBatch || currentBatch.length === 0) return error(404, 'Not Found');
		const fromState = currentBatch[0].state;

		// eslint-disable-next-line no-useless-assignment
		let vesselId: number | null = null;

		if (vesselIdStr === 'clear' || vesselIdStr === 'freitext') {
			vesselId = null;
		} else if (vesselIdStr) {
			vesselId = parseInt(vesselIdStr, 10);
		} else {
			vesselId = currentBatch[0].vesselId;
		}

		// If a vessel was selected, look up its name to save in the transfer log
		if (vesselId && !isNaN(vesselId)) {
			const vesselQuery = await db
				.select({ name: vessels.name })
				.from(vessels)
				.where(eq(vessels.id, vesselId))
				.limit(1);
			if (vesselQuery.length > 0) {
				containerName = vesselQuery[0].name;
			}
		} else if (!containerName) {
			containerName = 'Unbekanntes Gefäß';
		}

		// 1. Log transfer
		await db.insert(batchTransfers).values({
			containerName,
			batchId,
			date: Date.now(),
			fromState,
			toState: nextState,
			note: note || null
		});

		// 2. Update batch state and vessel
		await db.update(batches).set({ state: nextState, vesselId }).where(eq(batches.id, batchId));

		return { success: true };
	},
	bottleBatch: async ({ params, request }) => {
		const batchId = parseInt(params.id, 10);
		const data = await request.formData();
		const note = (data.get('containerName') as string) || '';
		const bottleIds = data.getAll('bottleIds') as string[];

		const currentBatch = await db
			.select({ state: batches.state })
			.from(batches)
			.where(eq(batches.id, batchId))
			.limit(1);
		if (!currentBatch || currentBatch.length === 0) return error(404, 'Not Found');
		const fromState = currentBatch[0].state;

		// 1. Log transfer (to BOTTLED state)
		await db.insert(batchTransfers).values({
			containerName: 'Flaschen' + (note ? ` (${note})` : ''),
			batchId,
			date: Date.now(),
			fromState,
			toState: BatchState.BOTTLED,
			note: null
		});

		// 2. Update batch state
		await db
			.update(batches)
			.set({ state: BatchState.BOTTLED, endDate: Date.now() })
			.where(eq(batches.id, batchId));

		// 3. Mark selected bottles as BOTTLED
		if (bottleIds && bottleIds.length > 0) {
			for (const bIdStr of bottleIds) {
				const bId = parseInt(bIdStr, 10);
				if (!isNaN(bId)) {
					await db.insert(bottleMovements).values({
						bottleId: bId,
						batchId,
						movement: BottleMovement.BOTTLED,
						date: Date.now(),
						note: note || 'Abgefüllt aus ' + batchId
					});
				}
			}
		}

		return { success: true };
	},
	delete: async ({ params }) => {
		const batchId = parseInt(params.id, 10);
		if (isNaN(batchId)) {
			return fail(400, { error: 'Ungültige Ansatz-ID' });
		}

		// Check if batch is linked to bottle tracking movements
		const existingBottleMovements = await db
			.select()
			.from(bottleMovements)
			.where(eq(bottleMovements.batchId, batchId))
			.limit(1);
		if (existingBottleMovements.length > 0) {
			return fail(400, {
				error:
					'Ansatz kann nicht gelöscht werden, da ihm bereits ab- oder umgefüllte Flaschen zugewiesen wurden.'
			});
		}

		try {
			await db.delete(batchNotes).where(eq(batchNotes.batchId, batchId));
			await db.delete(batchTransfers).where(eq(batchTransfers.batchId, batchId));
			// No batch_steps implemented currently according to schema, but just to be safe if there was one we would wait for foreign key cascade or delete it.
			await db.delete(batches).where(eq(batches.id, batchId));

			// eslint-disable-next-line @typescript-eslint/no-unused-vars
		} catch (e) {
			return fail(500, { error: 'Fehler beim Löschen des Ansatzes.' });
		}

		throw redirect(303, '/batches');
	}
};
