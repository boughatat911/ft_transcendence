export type NestedMessages = { [key: string]: string | NestedMessages };

export interface ContribLocaleMessages {
  en: NestedMessages;
  fr: NestedMessages;
  es: NestedMessages;
}