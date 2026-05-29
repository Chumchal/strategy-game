export interface MessageConfig {
  title: string;
  text: string;
  image?: string;
  video?: string;
  autoOpen?: boolean; // výchozí: true — dialog se otevře automaticky při přidání zprávy
}
