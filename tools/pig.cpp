// Renders the piggy bank as a glazed ceramic object (our own design), by marching rays through a shape made of formulas.
// g++ -O3 -ffast-math -fopenmp tools/pig.cpp -o /tmp/pig && /tmp/pig <look 0-3> <width> <samples> out.raw, see tools/pig.py
#include "studio.h"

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
int main(int n, char** arg) {
  int look = atoi(arg[1]), W = atoi(arg[2]), S = atoi(arg[3]), H = W * 7 / 8; vector<unsigned char> out(W * H * 4); vector<float> lip(W, 0);
  const V ROSE = {.86f, .50f, .50f}, CREAM = {.95f, .88f, .82f}, BERRY = {.46f, .065f, .16f}, BLUSH = {.93f, .70f, .67f};
  const float span = 3.05f;
  #pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) {
    V sum = {0, 0, 0}; float cover = 0;
    for (int s = 0; s < S * S; s++) {
      float u = ((i + (s % S + .5f) / S) / W - .5f) * span, v = (.5f - (j + (s / S + .5f) / S) / H) * span * H / W - .07f;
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
        V C = seen(R); float fr = .045f + .5f * powf(1 - sat(-dot(N, d)), 5);
        V refl = room(C, mixf(.34f, .07f, glaze)); col = col + refl * (fr * mixf(.55f, 1.35f, glaze) * mixf(.3f, 1, ao));
      } else { // soft shadow on the table
        float g = d.y < 0 ? (GROUND - o.y) / d.y : -1; al = 0; col = {.30f, .10f, .15f};
        if (g > 0) { V q = o + d * g; float r = len({(q.x + .02f) / 1.12f, 0, q.z / .82f}); float near = scene(q + V{0, .02f, 0}); al = .34f * powf(1 - step_(.15f, 1.28f, r), 1.3f) + .40f * expf(-near * 17) * (r < 1.4f); }
      }
      cover += al; sum = sum + col * al;
    }
    float c = cover / (S * S); V q = c > 0 ? sum * (1 / cover) : sum; 
    unsigned char* z = &out[(j * W + i) * 4]; z[0] = tone(q.x); z[1] = tone(q.y); z[2] = tone(q.z); z[3] = (unsigned char)(255 * sat(c) + .5f);
  }
  FILE* f = fopen(arg[4], "wb"); fwrite(out.data(), 1, out.size(), f); fclose(f);
}
