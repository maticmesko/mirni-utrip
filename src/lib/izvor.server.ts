import { getRequest } from "@tanstack/react-start/server";

/** Javni naslov strani; za posrednikom je zahteva lahko http, navzven pa je vedno https. */
export const izvor = () => new URL(getRequest().url).origin.replace(/^http:\/\/(?!localhost|127\.)/, "https://");
