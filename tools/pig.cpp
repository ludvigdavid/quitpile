// Renders the piggy bank as a glazed ceramic object (our own design), by marching rays through a shape made of formulas.
// g++ -O3 -ffast-math -fopenmp tools/pig.cpp -o /tmp/pig && /tmp/pig <look 0-3> <width> <samples> out.raw, see tools/pig.py
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
using namespace std;
struct V { float x, y, z; };
static V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static V operator*(V a, float s) { return {a.x * s, a.y * s, a.z * s}; }
static V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static float len(V a) { return sqrtf(dot(a, a)); }
static V norm(V a) { return a * (1 / len(a)); }
static float mixf(float a, float b, float t) { return a + (b - a) * t; }
static V mix(V a, V b, float t) { return a + (b - a) * t; }
static float sat(float x) { return min(1.f, max(0.f, x)); }
static float step_(float a, float b, float x) { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }
static float join(float a, float b, float k) { float h = max(k - fabsf(a - b), 0.f) / k; return min(a, b) - h * h * k * .25f; }
static float carve(float a, float b, float k) { return -join(-a, b, k); }
static float ellipsoid(V p, V r) { float k0 = len({p.x / r.x, p.y / r.y, p.z / r.z}), k1 = len({p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z)}); return k0 * (k0 - 1) / max(k1, 1e-4f); }
static float cylX(V p, float r, float h, float e) { float a = hypotf(p.y, p.z) - r + e, b = fabsf(p.x) - h + e; return min(max(a, b), 0.f) + hypotf(max(a, 0.f), max(b, 0.f)) - e; }
static float leg(V p, float top, float bottom, float h, float e) { float r = mixf(bottom, top, sat((p.y + h) / (2 * h))), a = hypotf(p.x, p.z) - r + e, b = fabsf(p.y) - h + e; return (min(max(a, b), 0.f) + hypotf(max(a, 0.f), max(b, 0.f)) - e) * .95f; }
static float box(V p, V b, float e) { V q = {fabsf(p.x) - b.x + e, fabsf(p.y) - b.y + e, fabsf(p.z) - b.z + e}; return len({max(q.x, 0.f), max(q.y, 0.f), max(q.z, 0.f)}) + min(max(q.x, max(q.y, q.z)), 0.f) - e; }
static V rz(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x + s * p.y, -s * p.x + c * p.y, p.z}; }
static V ry(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z}; }
static V rx(V p, float a) { float c = cosf(a), s = sinf(a); return {p.x, c * p.y + s * p.z, -s * p.y + c * p.z}; }

const float GROUND = -1.0f;
static float body(V p) {
  V m = {p.x, p.y, fabsf(p.z)};
  float d = ellipsoid(rz(p, .05f), {1.06f, .82f, .80f});
  d = join(d, cylX(rz(p - V{1.03f, -.02f, 0}, .05f), .265f, .20f, .07f), .20f);                // snout
  for (int i = 0; i < 2; i++) d = join(d, leg(m - V{i ? .50f : -.52f, -.74f, .37f}, .24f, .185f, .26f, .05f), .14f);
  V e = m - V{.60f, .74f, .36f}; e = rx(e, .45f); e = rz(e, .5f);                               // ears: thin leaves, hollowed in front
  float ear = ellipsoid(e, {.15f, .25f, .075f}); ear = carve(ear, ellipsoid(e - V{.09f, .03f, .02f}, {.085f, .17f, .07f}), .04f);
  d = join(d, ear, .07f);
  V t = p - V{-1.11f, .20f, 0}; t = ry(t, .5f);                                                 // tail: one small loop
  if (len(t) < .5f) { float q = 9; V b{}; for (int i = 0; i <= 48; i++) { float f = i / 48.f, a = -.9f - f * 7.2f, r = mixf(.125f, .055f, f); V c = {r * cosf(a), r * sinf(a), f * .16f - .05f}; if (!i) c = {.16f, -.10f, -.05f};
    if (i) { V g = c - b, s = t - b; float k = sat(dot(s, g) / dot(g, g)); q = min(q, len(s - g * k) - mixf(.040f, .026f, f)); } b = c; } d = join(d, q, .04f); }
  d = carve(d, len(m - V{1.25f, -.03f, .085f}) - .047f, .03f);                                   // nostrils
  d = carve(d, box(p - V{-.06f, .80f, 0}, {.25f, .30f, .062f}, .045f), .05f);                   // slot
  return d;
}
static float eye(V p) { return len(V{p.x, p.y, fabsf(p.z)} - V{.845f, .245f, .405f}) - .036f; }
static float scene(V p) { return min(body(p), eye(p)); }
static V normal(V p) { const float e = .0012f; V a = {1, -1, -1}, b = {-1, -1, 1}, c = {-1, 1, -1}, d = {1, 1, 1}; return norm(a * scene(p + a * e) + b * scene(p + b * e) + c * scene(p + c * e) + d * scene(p + d * e)); }
// The room: a large soft window to the upper left, a thin light strip to the right, a warm floor
static float pane(V d, V c, V u, float w, float h, float soft) { c = norm(c); u = norm(u - c * dot(u, c)); V v = {c.y * u.z - c.z * u.y, c.z * u.x - c.x * u.z, c.x * u.y - c.y * u.x}; float k = dot(d, c); if (k <= 0) return 0; float x = fabsf(dot(d, v)) / k, y = fabsf(dot(d, u)) / k; return (1 - step_(w - soft, w + soft, x)) * (1 - step_(h - soft, h + soft, y)); }
static V room(V d, float soft) {
  V c = mix({.62f, .50f, .48f}, {1.0f, .97f, .95f}, step_(-.5f, .9f, d.y));
  c = c * .55f; c = c + V{1.f, .98f, .95f} * (2.6f * pane(d, {.50f, .80f, .75f}, {0, 1, 0}, .34f, .34f, soft));
  return c + V{1.f, .93f, .92f} * (1.1f * pane(d, {-.95f, .22f, .32f}, {0, 1, 0}, .10f, .6f, soft));
}
int main(int n, char** arg) {
  int look = atoi(arg[1]), W = atoi(arg[2]), S = atoi(arg[3]), H = W * 7 / 8; vector<unsigned char> out(W * H * 4); vector<float> lip(W, 0);
  const V ROSE = {.86f, .50f, .50f}, CREAM = {.95f, .88f, .82f}, BERRY = {.46f, .065f, .16f}, BLUSH = {.93f, .70f, .67f};
  const float yaw = -.42f, lift = .36f, span = 3.05f; // the camera looks a little from the front and a little from above
  #pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) {
    V sum = {0, 0, 0}; float cover = 0;
    for (int s = 0; s < S * S; s++) {
      float u = ((i + (s % S + .5f) / S) / W - .5f) * span, v = (.5f - (j + (s / S + .5f) / S) / H) * span * H / W - .07f;
      auto cam = [&](V p) { p = rx(p, lift); return ry(p, -yaw); }; // from camera to pig
      const float far = 9; V o = {0, 0, far}, d = norm({u, v, -far}); o = cam(o); d = cam(d);
      float t = far - 2.2f, h = 1; int k = 0; for (; k < 260 && t < far + 2.6f; k++) { h = scene(o + d * t); if (h < .0005f) break; t += h * .7f; }
      V p = o + d * t; V col; float al = 1;
      if (h < .004f) {
        V N = normal(p); bool isEye = eye(p) < body(p); float occ = 0, w = 1; for (int q = 1; q < 6; q++) { float r = .05f * q; occ += (r - scene(p + N * r)) * w; w *= .7f; } float ao = sat(1 - 1.5f * occ), ground = sat((p.y - GROUND) * 1.4f + .25f);
        V L = norm(cam(norm({.42f, .80f, .75f})));
        float sh = 1; for (float r = .03f; r < 1.6f;) { float g = scene(p + L * r); sh = min(sh, 7 * g / r); if (sh < .01f) break; r += max(.02f, g); } sh = sat(sh);
        float wrap = sat((dot(N, L) + .5f) / 1.5f), key = wrap * mixf(.55f, 1, sh), sky = .5f + .5f * N.y;
        V base; float dip = p.y + .05f * sinf(p.x * 2.1f + 1) + .03f * sinf(p.z * 3);
        float glaze = 1, edge = 0;
        if (look == 0) base = ROSE; else if (look == 1) { float q = step_(-.235f, -.225f, dip); base = mix(CREAM, BERRY, q); glaze = mixf(.25f, 1, q); } else if (look == 2) { base = BLUSH; glaze = .35f; } else { float q = step_(-.335f, -.325f, dip); base = mix(CREAM, ROSE, q); glaze = mixf(.25f, 1, q); }
        float hole = max(fabsf(p.x + .06f) / .25f, fabsf(p.z) / .062f); if (hole < 1 && p.y > .3f) base = base * mixf(.10f, 1, step_(.72f, .815f, p.y));
        if (isEye) { base = {.10f, .03f, .05f}; glaze = 1; }
        V light = V{1.0f, .96f, .92f} * (1.02f * key) + V{.93f, .84f, .86f} * (.52f * sky * ao) + V{1.f, .74f, .70f} * (.34f * (1 - sky) * ground);
        col = base * light * mixf(.55f, 1, ao) * mixf(.85f, 1, ground);
        col = col + base * V{1, .55f, .5f} * (.10f * (1 - fabsf(dot(N, d)))); // light that comes through the thin clay
        V R = d - N * (2 * dot(d, N)); // the room in camera space, so the highlights stay where a photographer wants them
        V C = rx(ry(R, yaw), -lift); float fr = .045f + .5f * powf(1 - sat(-dot(N, d)), 5);
        V refl = room(C, mixf(.34f, .07f, glaze)); col = col + refl * (fr * mixf(.55f, 1.35f, glaze) * mixf(.3f, 1, ao));
      } else { // soft shadow on the table
        float g = d.y < 0 ? (GROUND - o.y) / d.y : -1; al = 0; col = {.30f, .10f, .15f};
        if (g > 0) { V q = o + d * g; float r = len({(q.x + .02f) / 1.12f, 0, q.z / .82f}); float near = scene(q + V{0, .02f, 0}); al = .34f * powf(1 - step_(.15f, 1.28f, r), 1.3f) + .40f * expf(-near * 17) * (r < 1.4f); }
      }
      cover += al; sum = sum + col * al;
    }
    float c = cover / (S * S); V q = c > 0 ? sum * (1 / cover) : sum; auto tone = [](float x) { x = x * 1.02f; x = x < .75f ? x : .75f + .25f * (1 - expf(-(x - .75f) / .25f)); return (unsigned char)(255 * sat(powf(x, 1 / 1.35f)) + .5f); };
    unsigned char* z = &out[(j * W + i) * 4]; z[0] = tone(q.x); z[1] = tone(q.y); z[2] = tone(q.z); z[3] = (unsigned char)(255 * sat(c) + .5f);
  }
  FILE* f = fopen(arg[4], "wb"); fwrite(out.data(), 1, out.size(), f); fclose(f);
}
