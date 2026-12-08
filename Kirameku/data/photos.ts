export interface Photo {
  id: string;
  url: string;
  caption: string;
  orientation: "landscape" | "portrait" | "square";
}

export interface PhotoDay {
  date: string;
  label: string;
  photos: Photo[];
}

// 照片墙现在从后端 API 获取数据，这里仅保留类型与空样例。
export const photoDays: PhotoDay[] = [];
