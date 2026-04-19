import { db } from '$lib/server/db';
import { person, personWishes } from '$lib/server/db/schema';
import { desc, count, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	// Get all persons and their wish count
	const contacts = await db
		.select({
			id: person.id,
			name: person.name,
			email: person.email,
			phone: person.phone,
			wishesCount: count(personWishes.id)
		})
		.from(person)
		.leftJoin(personWishes, eq(person.id, personWishes.personId))
		.groupBy(person.id)
		.orderBy(desc(person.id));

	return { contacts };
};
