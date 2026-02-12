import axios from 'axios';
import { OpenAPI } from '../generated/core/OpenAPI';
import { InventoryService } from '../generated/services/InventoryService';

const TOKEN_REFRESH_BUFFER_MS = 60_000;

export interface CaratLogicClientOptions {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

/** Optional query params for GET /api/v1/inventory/gem (subset; add more as needed). */
export interface GetGemsParams {
  page?: number;
  limit?: number;
  sortBy?: 'gemId' | 'gemType' | 'caratWeight' | 'createdAt' | 'updatedAt' | 'pricing.sellingPricePerCarat';
  sortOrder?: 'asc' | 'desc';
  gemType?: string;
  color?: string;
  clarity?: string;
  cut?: string;
  origin?: string;
  treatment?: string;
  certificateType?: string;
  warehouseType?: string;
  status?: string;
  stockType?: string;
  ownershipStatus?: string;
  minCaratWeight?: number;
  maxCaratWeight?: number;
  minSellingPrice?: number;
  maxSellingPrice?: number;
  minGemsExpense?: number;
  maxGemsExpense?: number;
  minLength?: number;
  maxLength?: number;
  minBreadth?: number;
  maxBreadth?: number;
  minDepth?: number;
  maxDepth?: number;
  isActive?: boolean;
  isArchive?: boolean;
  archived?: boolean;
  associatedEntity?: string;
  supplier?: string;
  search?: string;
}

/** Optional query params for GET /api/v1/inventory/diamond (subset; add more as needed). */
export interface GetDiamondsParams {
  page?: number;
  limit?: number;
  sortBy?: 'diamondId' | 'shape' | 'caratWeight' | 'createdAt' | 'updatedAt' | 'pricing.sellingPricePerCarat' | 'clarity' | 'cut';
  sortOrder?: 'asc' | 'desc';
  shape?: string;
  clarity?: string;
  cut?: string;
  polish?: string;
  symmetry?: string;
  colorGrade?: string;
  fancyColor?: string;
  treatment?: string;
  certificateType?: string;
  warehouseType?: string;
  status?: string;
  stockType?: string;
  ownershipStatus?: string;
  minCaratWeight?: number;
  maxCaratWeight?: number;
  minSellingPrice?: number;
  maxSellingPrice?: number;
  minDiamondExpense?: number;
  maxDiamondExpense?: number;
  minDepthPercentage?: number;
  maxDepthPercentage?: number;
  minTablePercentage?: number;
  maxTablePercentage?: number;
  minLength?: number;
  maxLength?: number;
  minBreadth?: number;
  maxBreadth?: number;
  minDepth?: number;
  maxDepth?: number;
  isActive?: boolean;
  isArchive?: boolean;
  archived?: boolean;
  associatedEntity?: string;
  supplier?: string;
  search?: string;
}

interface TokenCache {
  access_token: string;
  expires_at: number;
  expires_in: number;
  token_type: string;
}

export class CaratLogicClient {
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;
  private tokenCache: TokenCache | null = null;

  constructor(options: CaratLogicClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.clientId = options.clientId;
    this.clientSecret = options.clientSecret;
    OpenAPI.BASE = this.baseUrl;
  }

  private async ensureToken(): Promise<void> {
    const now = Date.now();
    if (
      this.tokenCache &&
      this.tokenCache.expires_at - TOKEN_REFRESH_BUFFER_MS > now
    ) {
      OpenAPI.TOKEN = this.tokenCache.access_token;
      return;
    }
    const url = `${this.baseUrl}/oauth/token`;
    const basicAuth = Buffer.from(
      `${this.clientId}:${this.clientSecret}`,
      'utf8'
    ).toString('base64');
    const response = await axios.post<{ data: TokenResponse }>(
      url,
      new URLSearchParams({ grant_type: 'client_credentials' }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${basicAuth}`,
        },
      }
    );
    const data = response.data.data;
    const expires_in = data.expires_in ?? 0;
    this.tokenCache = {
      access_token: data.access_token ?? '',
      expires_at: now + expires_in * 1000,
      expires_in,
      token_type: data.token_type ?? 'Bearer',
    };
    OpenAPI.TOKEN = this.tokenCache.access_token;
  }

  /**
   * Get the current access token (from cache or by fetching).
   * Optional; most callers use getGems() / getDiamonds() directly.
   */
  async getAccessToken(): Promise<TokenResponse> {
    await this.ensureToken();
    const c = this.tokenCache!;
    return {
      access_token: c.access_token,
      token_type: c.token_type,
      expires_in: Math.max(0, Math.floor((c.expires_at - Date.now()) / 1000)),
    };
  }

  async getGems(params?: GetGemsParams): Promise<Record<string, unknown>> {
    await this.ensureToken();
    const p = params ?? {};
    return InventoryService.getApiV1InventoryGem(
      p.page ?? 1,
      p.limit ?? 10,
      p.sortBy,
      p.sortOrder ?? 'desc',
      p.gemType,
      p.color,
      p.clarity,
      p.cut,
      p.origin,
      p.treatment,
      p.certificateType,
      p.warehouseType,
      p.status,
      p.stockType,
      p.ownershipStatus,
      p.minCaratWeight,
      p.maxCaratWeight,
      p.minSellingPrice,
      p.maxSellingPrice,
      p.minGemsExpense,
      p.maxGemsExpense,
      p.minLength,
      p.maxLength,
      p.minBreadth,
      p.maxBreadth,
      p.minDepth,
      p.maxDepth,
      p.isActive,
      p.isArchive,
      p.archived,
      p.associatedEntity,
      p.supplier,
      p.search
    );
  }

  async getDiamonds(params?: GetDiamondsParams): Promise<Record<string, unknown>> {
    await this.ensureToken();
    const p = params ?? {};
    return InventoryService.getApiV1InventoryDiamond(
      p.page ?? 1,
      p.limit ?? 10,
      p.sortBy,
      p.sortOrder ?? 'desc',
      p.shape,
      p.clarity,
      p.cut,
      p.polish,
      p.symmetry,
      p.colorGrade,
      p.fancyColor,
      p.treatment,
      p.certificateType,
      p.warehouseType,
      p.status,
      p.stockType,
      p.ownershipStatus,
      p.minCaratWeight,
      p.maxCaratWeight,
      p.minSellingPrice,
      p.maxSellingPrice,
      p.minDiamondExpense,
      p.maxDiamondExpense,
      p.minDepthPercentage,
      p.maxDepthPercentage,
      p.minTablePercentage,
      p.maxTablePercentage,
      p.minLength,
      p.maxLength,
      p.minBreadth,
      p.maxBreadth,
      p.minDepth,
      p.maxDepth,
      p.isActive,
      p.isArchive,
      p.archived,
      p.associatedEntity,
      p.supplier,
      p.search
    );
  }
}
