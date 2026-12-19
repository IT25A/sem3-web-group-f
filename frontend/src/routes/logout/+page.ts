import type {PageLoad} from './$types';
import {api} from "#lib/api.ts";
import {redirect} from "@sveltejs/kit";

export const load: PageLoad = async ({fetch}) => {
    await api("/auth/logout", {method: "POST"}, fetch);
    redirect(302, "/");
};