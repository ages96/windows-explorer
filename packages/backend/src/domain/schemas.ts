import { z } from "zod";

export const FolderResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  parentId: z.number().nullable(),
  createdAt: z.date(),
});

export const FolderWithChildrenSchema = z.object({
  id: z.number(),
  name: z.string(),
  parentId: z.number().nullable(),
  createdAt: z.date(),
  children: z.array(z.lazy(() => FolderWithChildrenSchema)),
  files: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      size: z.number(),
      mimeType: z.string(),
      createdAt: z.date(),
    })
  ),
});

export const FileResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  size: z.number(),
  mimeType: z.string(),
  createdAt: z.date(),
});

export const ErrorResponseSchema = z.object({
  error: z.string(),
  message: z.string(),
  statusCode: z.number(),
});

export type FolderResponse = z.infer<typeof FolderResponseSchema>;
export type FolderWithChildren = z.infer<typeof FolderWithChildrenSchema>;
export type FileResponse = z.infer<typeof FileResponseSchema>;
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
