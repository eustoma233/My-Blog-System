import { NextRequest, NextResponse } from "next/server";
import Meting from "@meting/core";

interface MetingTrack {
  id?: string | number;
  name?: string;
  artist?: string[] | string;
  pic_id?: string;
  url_id?: string;
  lyric_id?: string;
}

interface SongData {
  id: string;
  title: string;
  artist: string;
  cover: string;
  src: string;
  lrcUrl: string;
}

/** 安全解析 Meting 返回的 JSON，异常时返回空数组而不是让整个接口崩溃 */
function parseTracks(raw: unknown): MetingTrack[] {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is MetingTrack =>
            Boolean(item && typeof item === "object")
        )
      : [];
  } catch {
    return [];
  }
}

function normalizeUrl(url: unknown): string {
  return typeof url === "string" ? url.replace(/^http:\/\//, "https://") : "";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const playlistId = searchParams.get("id");
  const songIds = searchParams.get("ids");

  if (!playlistId && !songIds) {
    return NextResponse.json(
      { error: "需要提供 id (歌单ID) 或 ids (歌曲ID,逗号分隔)" },
      { status: 400 }
    );
  }

  const meting = new Meting("netease");
  meting.format(true);

  try {
    let tracks: MetingTrack[] = [];

    if (playlistId) {
      // 只保留带有可用 url_id 的曲目
      const raw = await meting.playlist(playlistId);
      tracks = parseTracks(raw).filter((track) => Boolean(track.url_id));
    } else if (songIds) {
      const ids = songIds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      // 单曲解析失败只丢这一首，不影响整个歌单
      const results = await Promise.allSettled(
        ids.map(async (id) => parseTracks(await meting.song(id)))
      );
      tracks = results.flatMap((result) =>
        result.status === "fulfilled" ? result.value : []
      );
    }

    tracks = tracks.filter(
      (track) => track.id !== undefined && Boolean(track.url_id)
    );

    // 逐首处理：VIP、版权受限或解析失败的歌曲直接返回 null，最后统一过滤
    const results = await Promise.allSettled(
      tracks.map(async (track): Promise<SongData | null> => {
        let src = "";
        try {
          const urlRaw = await meting.url(track.url_id as string, 320);
          const urlData = JSON.parse(urlRaw as string) as { url?: string };
          src = normalizeUrl(urlData?.url);
        } catch {
          // VIP / 无法解析的歌曲：跳过
        }

        // 没有可播放地址就不必再请求封面和歌词
        if (!src) return null;

        let cover = "";
        try {
          const picRaw = await meting.pic(track.pic_id as string, 300);
          const picData = JSON.parse(picRaw as string) as { url?: string };
          cover = normalizeUrl(picData?.url);
        } catch {
          // 封面失败不影响播放
        }

        return {
          id: String(track.id),
          title: track.name || "未知歌曲",
          artist: Array.isArray(track.artist)
            ? track.artist.join(", ")
            : String(track.artist || "未知歌手"),
          cover,
          src,
          lrcUrl: track.lyric_id
            ? `https://api.injahow.cn/meting/?server=netease&type=lrc&id=${track.lyric_id}`
            : "",
        };
      })
    );

    const songs = results.flatMap((result) =>
      result.status === "fulfilled" && result.value ? [result.value] : []
    );

    return NextResponse.json(songs);
  } catch (err) {
    console.error("Meting error:", err);
    return NextResponse.json(
      { error: "获取音乐数据失败" },
      { status: 500 }
    );
  }
}
