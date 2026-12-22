import { newTabNote } from "@/content/ui";

/** Goes inside a link that opens a new tab, so people hear about it before they follow it */
export const NewTabNote = () => <span className="visually-hidden"> {newTabNote}</span>;
