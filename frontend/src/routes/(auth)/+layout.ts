import type { LayoutLoad } from './$types';
import { api, ApiError, type User } from '#lib/api.ts';
import { redirect } from '@sveltejs/kit';

export const load: LayoutLoad = async ({ fetch }) => {
	const user = await api<User>('/auth/session', undefined, fetch).catch((error: ApiError) => {
		if (error.status === 401) {
			redirect(302, '/login');
		} else throw error;
	});

	return {
		user
	};
};
