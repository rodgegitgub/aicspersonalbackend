import { writable } from "svelte/store";

const STORAGE_KEY = "aics_current_user";

function loadUser(): Record<string, unknown> | null {
	if (typeof localStorage === "undefined") return null;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}

function saveUser(user: Record<string, unknown> | null) {
	if (typeof localStorage === "undefined") return;
	if (user) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
	} else {
		localStorage.removeItem(STORAGE_KEY);
	}
}

export const currentUser = writable<Record<string, unknown> | null>(loadUser());

currentUser.subscribe((user) => saveUser(user));

export function login(user: Record<string, unknown>) {
	currentUser.set(user);
}

export function logout() {
	currentUser.set(null);
}
