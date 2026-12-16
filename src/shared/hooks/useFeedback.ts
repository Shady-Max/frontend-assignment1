import { createContext, useContext } from "react";

export type Feedback = (
  message: string,
  severity?: "success" | "error" | "info",
) => void;

export const FeedbackContext = createContext<Feedback>(() => {});

export const useFeedback = () => useContext(FeedbackContext);
