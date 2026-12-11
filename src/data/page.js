// Page content lives in src/content-data/pages.json (no CMS needed).
// Images referenced there are served from the public/images folder.
import pages from '../content-data/pages.json';

export async function fetchData() {
    return pages;
}

export async function getPageById(id) {
    return pages.filter((page) => page._id === id);
}
