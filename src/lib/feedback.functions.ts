import { createServerFn } from "@tanstack/react-start";
import { feedbackSchema } from "@/components/personal/feedback";
import { storeFeedback } from "./feedback.server";

export const sendFeedback = createServerFn({ method: "POST" })
  .inputValidator((d) => feedbackSchema.parse(d))
  .handler(async ({ data }) => storeFeedback(data));
