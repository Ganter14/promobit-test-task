export type Volume = {
  name: string;
  type: 'file' | 'block';
  sizeBytes: number;
}
