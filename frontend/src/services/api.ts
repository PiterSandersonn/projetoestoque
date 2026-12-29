const BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:8080' : '')
).replace(/\/+$/, '');

type RequestData = unknown;

async function handleResponse<T>(response: Response): Promise<T> {
  const responseText = await response.text();

  // O backend atual pode devolver 400 para falhas de autenticação porque
  // algumas exceções RuntimeException são convertidas em Bad Request.
  const falhaDeToken =
    response.status === 401 ||
    (response.status === 400 &&
      /token|jwt/i.test(responseText) &&
      /expirad|expired|inv[aá]lid|invalid|compact|malform/i.test(responseText));

  if (falhaDeToken) {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('usuarioLogado');

    window.dispatchEvent(new Event('auth:session-expired'));
    throw new Error('Sua sessão expirou. Faça login novamente.');
  }

  if (!response.ok) {
    throw new Error(
      responseText || `Erro na requisição: ${response.status}`
    );
  }

  if (!responseText) {
    return undefined as T;
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    return responseText as T;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!BASE_URL) {
    throw new Error(
      'URL do backend não configurada. Verifique VITE_API_URL na Vercel.'
    );
  }

  const token = localStorage.getItem('token');
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (options.body !== undefined && options.body !== null) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${BASE_URL}/${endpoint.replace(/^\/+/, '')}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  return handleResponse<T>(response);
}

export const api = {
  async get<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, {
      method: 'GET',
    });
  },

  async post<T>(endpoint: string, data?: RequestData): Promise<T> {
    return request<T>(endpoint, {
      method: 'POST',
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  },

  async put<T>(endpoint: string, data?: RequestData): Promise<T> {
    return request<T>(endpoint, {
      method: 'PUT',
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  },

  async patch<T>(endpoint: string, data?: RequestData): Promise<T> {
    return request<T>(endpoint, {
      method: 'PATCH',
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  },

  async delete<T>(endpoint: string): Promise<T> {
    return request<T>(endpoint, {
      method: 'DELETE',
    });
  },
};
