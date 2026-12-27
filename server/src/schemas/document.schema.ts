import { z } from "zod";

export const addDocumentUrlSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
});
