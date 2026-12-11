// Site-wide settings (header, footer, favicon) live in src/content-data/site.json.
import site from '../content-data/site.json';

export async function fetchData() {
    return site;
}
