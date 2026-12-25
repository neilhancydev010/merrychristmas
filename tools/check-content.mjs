// Lists what is still empty, and fails if the site is not ready to publish.
import content from "../js/content.js";
import { audit } from "../js/content-tools.js";
const { empty, placeholders } = audit(content);
if (empty.length) console.log(`Still empty, and hidden on the site:\n  ${empty.join("\n  ")}`);
if (placeholders.length) console.log(`Placeholders that must not be published:\n  ${placeholders.join("\n  ")}`);
process.exit(placeholders.length ? 1 : 0);
