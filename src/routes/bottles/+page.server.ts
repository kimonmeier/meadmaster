import { db } from '$lib/server/db';
import { bottles, bottleMovements, batches, person } from '$lib/server/db/schema';
import { eq, desc } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const allBottles = await db.select().from(bottles);

	const enrichedBottles = await Promise.all(
		allBottles.map(async (bottle) => {
			const latestMovementResult = await db
				.select({
					movement: bottleMovements.movement,
					date: bottleMovements.date,
					batchName: batches.name,
					personName: person.name
				})
				.from(bottleMovements)
				.leftJoin(batches, eq(bottleMovements.batchId, batches.id))
				.leftJoin(person, eq(bottleMovements.person, person.id))
				.where(eq(bottleMovements.bottleId, bottle.id))
				.orderBy(desc(bottleMovements.date))
				.limit(1);

			return {
				...bottle,
				latestStatus: latestMovementResult[0] || null
			};
		})
	);

	return {
		bottles: enrichedBottles
	};
};
