import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { HttpRequest } from '@angular/common/http';

export function expectRequest(
  http: HttpTestingController,
  url: string | RegExp | ((req: HttpRequest<any>) => boolean),
  method: string
): TestRequest {
  if (typeof url === 'string') {
    const req = http.expectOne(url);
    if (req.request.method.toUpperCase() !== method.toUpperCase()) {
      throw new Error(`Expected ${method} ${url} but got ${req.request.method}`);
    }
    return req;
  }

  if (url instanceof RegExp) {
    return http.expectOne(
      (req) => url.test(req.url) && req.method.toUpperCase() === method.toUpperCase()
    );
  }

  return http.expectOne((req) => url(req) && req.method.toUpperCase() === method.toUpperCase());
}

export function flushJson<T = any>(req: TestRequest, body: T, status = 200, statusText = 'OK') {
  req.flush(body as any, { status, statusText });
}

export function flushError(req: TestRequest, status = 400, message = 'Bad Request') {
  req.flush({ message } as any, { status, statusText: message });
}
