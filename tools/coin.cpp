// Renders the 1 krona coin in the same glazed ceramic, light and camera as the piggy bank, turned by an angle around its upright axis.
// See tools/coin.py
#include "studio.h"

static float line(float x, float y, float ax, float ay, float bx, float by) { float px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay, k = sat((px * dx + py * dy) / (dx * dx + dy * dy)); return hypotf(px - dx * k, py - dy * k); }
static float disc(V p, float r, float h, float e) { float a = hypotf(p.x, p.y) - r + e, b = fabsf(p.z) - h + e; return min(max(a, b), 0.f) + hypotf(max(a, 0.f), max(b, 0.f)) - e; }
static float one(V p) { float x = p.z < 0 ? -p.x : p.x; return min(line(x, p.y, -.20f, .20f, .07f, .42f), line(x, p.y, .07f, .42f, .07f, -.43f)) - .125f; } // reads right from both sides
static float scene(V p) {
  V m = {p.x, p.y, fabsf(p.z)};
  float d = carve(disc(p, 1, .20f, .10f), disc(m - V{0, 0, .27f}, .79f, .12f, .05f), .07f);
  float f = one(p), q = m.z - .185f, e = .05f, a = f + e, b = q + e; // the 1, raised almost to the rim
  return join(d, min(max(a, b), 0.f) + hypotf(max(a, 0.f), max(b, 0.f)) - e, .05f);
}
static V normal(V p) { const float e = .004f; V a = {1, -1, -1}, b = {-1, -1, 1}, c = {-1, 1, -1}, d = {1, 1, 1}; return norm(a * scene(p + a * e) + b * scene(p + b * e) + c * scene(p + c * e) + d * scene(p + d * e)); }
int main(int, char** arg) { // turn, size, samples, file
  float turn = atof(arg[1]); int W = atoi(arg[2]), S = atoi(arg[3]); vector<unsigned char> out(W * W * 4);
  const float span = 36 / 14.9f, far = 46; // 36 points wide, the coin's radius is 14.9
  #pragma omp parallel for schedule(dynamic, 2)
  for (int j = 0; j < W; j++) for (int i = 0; i < W; i++) {
    V sum = {0, 0, 0}; float cover = 0;
    for (int s = 0; s < S * S; s++) {
      float u = ((i + (s % S + .5f) / S) / W - .5f) * span, v = (.5f - (j + (s / S + .5f) / S) / W) * span;
      auto in = [&](V p) { return ry(cam(p), turn); };
      V o = in({0, 0, far}), d = in(norm({u, v, -far})); float t = far - 1.5f, h = 1; for (int k = 0; k < 200 && t < far + 1.5f; k++) { h = scene(o + d * t); if (h < .001f) break; t += h * .8f; }
      if (h > .01f) continue;
      V p = o + d * t, N = normal(p), up = in({0, 0, 0}) * 0; up = ry(V{0, 1, 0}, turn);
      float occ = 0, w = 1; for (int q = 1; q < 6; q++) { float r = .05f * q; occ += (r - scene(p + N * r)) * w; w *= .7f; } float ao = sat(1 - 1.5f * occ);
      V L = norm(in(norm({.42f, .80f, .75f}))); float sh = 1; for (float r = .03f; r < 1.2f;) { float g = scene(p + L * r); sh = min(sh, 7 * g / r); if (sh < .01f) break; r += max(.02f, g); } sh = sat(sh);
      float key = sat((dot(N, L) + .8f) / 1.8f) * mixf(.78f, 1, sh), sky = .5f + .5f * dot(N, up);
      float face = step_(.80f, .74f, hypotf(p.x, p.y)) * step_(.0f, .03f, one(p)); // the glaze gathers, and darkens, in the field around the 1
      V base = mix({.93f, .61f, .21f}, {.87f, .47f, .11f}, face); base = mix(base, {.98f, .76f, .38f}, step_(.02f, -.03f, one(p)) * step_(.12f, .17f, fabsf(p.z)) * step_(.72f, .66f, hypotf(p.x, p.y)));
      V light = V{1.0f, .96f, .92f} * (1.02f * key) + V{.93f, .84f, .86f} * (.52f * sky * ao) + V{1.f, .80f, .62f} * (.44f * (1 - sky));
      V col = base * light * mixf(.62f, 1, ao); col = col + base * V{1, .7f, .35f} * (.12f * (1 - fabsf(dot(N, d))));
      V R = d - N * (2 * dot(d, N)); V C = ry(R, -turn); C = seen(C);
      float fr = .045f + .5f * powf(1 - sat(-dot(N, d)), 5); col = col + room(C, .07f) * (fr * 1.35f * mixf(.3f, 1, ao)) + room(C, .30f) * V{1, .78f, .36f} * (.10f * ao);
      cover += 1; sum = sum + col;
    }
    V q = cover ? sum * (1 / cover) : sum; unsigned char* z = &out[(j * W + i) * 4]; z[0] = tone(q.x); z[1] = tone(q.y); z[2] = tone(q.z); z[3] = (unsigned char)(255 * cover / (S * S) + .5f);
  }
  FILE* f = fopen(arg[4], "wb"); fwrite(out.data(), 1, out.size(), f); fclose(f);
}
