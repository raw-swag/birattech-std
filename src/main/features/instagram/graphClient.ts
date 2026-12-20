export interface ReelsContainerRequest {
  igUserId: string;
  videoUrl: string;
  caption: string;
  shareToFeed?: boolean;
}

export interface MediaInsights {
  plays: number;
  likes: number;
  comments: number;
  shares: number;
  saved: number;
}

export class InstagramGraphClient {
  private readonly baseUrl: string;
  private readonly accessToken: string;

  constructor(accessToken: string, baseUrl = 'https://graph.facebook.com/v21.0') {
    this.accessToken = accessToken;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`Instagram Graph API error: ${res.status}`);
    }
    return (await res.json()) as T;
  }

  async createReelsContainer(req: ReelsContainerRequest): Promise<{ id: string }> {
    return this.request<{ id: string }>(`/${req.igUserId}/media`, {
      method: 'POST',
      body: JSON.stringify({
        media_type: 'REELS',
        video_url: req.videoUrl,
        caption: req.caption,
        share_to_feed: req.shareToFeed ?? true,
      }),
    });
  }

  async getContainerStatus(containerId: string): Promise<{ status_code: string }> {
    return this.request<{ status_code: string }>(`/${containerId}?fields=status_code`);
  }

  async publishContainer(igUserId: string, containerId: string): Promise<{ id: string }> {
    return this.request<{ id: string }>(`/${igUserId}/media_publish`, {
      method: 'POST',
      body: JSON.stringify({ creation_id: containerId }),
    });
  }

  async getMediaInsights(mediaId: string): Promise<MediaInsights> {
    const data = await this.request<{
      data: Array<{ name: string; values: Array<{ value: number }> }>;
    }>(`/${mediaId}/insights?metric=plays,likes,comments,shares,saved`);

    const map = new Map<string, number>();
    for (const item of data.data ?? []) {
      map.set(item.name, item.values?.[0]?.value ?? 0);
    }
    return {
      plays: map.get('plays') ?? 0,
      likes: map.get('likes') ?? 0,
      comments: map.get('comments') ?? 0,
      shares: map.get('shares') ?? 0,
      saved: map.get('saved') ?? 0,
    };
  }
}
