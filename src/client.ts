import axios from 'axios';
import { Api } from '../generated';

export interface CaratLogicClientOptions {
  /** e.g. https://api-dev.caratlogic.com */
  baseUrl: string;
  clientId: string;
  clientSecret: string;
}

// Renew a little early, so a token can't expire on its way to the API
const RENEW_BEFORE_MS = 60_000;

/** The only handwritten part: logs in and keeps the token fresh. The methods are generated from openapi.yaml */
export class CaratLogicClient {
  readonly inventory: Api['inventory'];
  readonly holds: Api['holds'];

  private token?: { value: string; renewAt: number };
  private login?: Promise<string>;

  constructor(private readonly options: CaratLogicClientOptions) {
    const api = new Api({
      BASE: this.baseUrl,
      TOKEN: () => this.getAccessToken(),
      // Stock IDs may contain "/"
      ENCODE_PATH: encodeURIComponent,
    });
    this.inventory = api.inventory;
    this.holds = api.holds;
  }

  /** The current token. Every method calls this itself; use it only to call the API without the SDK */
  async getAccessToken(): Promise<string> {
    if (this.token && Date.now() < this.token.renewAt) return this.token.value;
    // Simultaneous calls share one login
    this.login ??= this.requestToken().finally(() => (this.login = undefined));
    return this.login;
  }

  private async requestToken(): Promise<string> {
    const { data } = await axios.post<{ access_token: string; expires_in: number }>(
      `${this.baseUrl}/oauth/token`,
      new URLSearchParams({ grant_type: 'client_credentials' }),
      { auth: { username: this.options.clientId, password: this.options.clientSecret } }
    );
    this.token = { value: data.access_token, renewAt: Date.now() + data.expires_in * 1000 - RENEW_BEFORE_MS };
    return data.access_token;
  }

  private get baseUrl(): string {
    return this.options.baseUrl.replace(/\/+$/, '');
  }
}
