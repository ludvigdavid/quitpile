// What the piggy bank and the coins share: shapes made of formulas, and the light in the room. So they look made by the same hands.
#pragma once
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

// The room: a large soft window to the upper left, a thin light strip to the right, a warm floor
static float pane(V d, V c, V u, float w, float h, float soft) { c = norm(c); u = norm(u - c * dot(u, c)); V v = {c.y * u.z - c.z * u.y, c.z * u.x - c.x * u.z, c.x * u.y - c.y * u.x}; float k = dot(d, c); if (k <= 0) return 0; float x = fabsf(dot(d, v)) / k, y = fabsf(dot(d, u)) / k; return (1 - step_(w - soft, w + soft, x)) * (1 - step_(h - soft, h + soft, y)); }
static V room(V d, float soft) {
  V c = mix({.62f, .50f, .48f}, {1.0f, .97f, .95f}, step_(-.5f, .9f, d.y));
  c = c * .55f; c = c + V{1.f, .98f, .95f} * (2.6f * pane(d, {.50f, .80f, .75f}, {0, 1, 0}, .34f, .34f, soft));
  return c + V{1.f, .93f, .92f} * (1.1f * pane(d, {-.95f, .22f, .32f}, {0, 1, 0}, .10f, .6f, soft));
}
// A colour as it is stored: a little soft in the highlights
static unsigned char tone(float x) { x = x * 1.02f; x = x < .75f ? x : .75f + .25f * (1 - expf(-(x - .75f) / .25f)); return (unsigned char)(255 * sat(powf(x, 1 / 1.35f)) + .5f); }
const float YAW = -.42f, LIFT = .36f; // the camera looks a little from the front and a little from above
static V cam(V p) { return ry(rx(p, LIFT), -YAW); }   // from the camera to the thing
static V seen(V p) { return rx(ry(p, YAW), -LIFT); }  // and back
