import type {PageLoad} from './$types';
import {api, type PlaneType} from "#lib/api.ts";

export const load: PageLoad = async ( {fetch}) => {
    return {
        types: await api<PlaneType[]>("/planeType", undefined, fetch)
    };
};