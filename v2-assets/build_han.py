# 한계획 시제품 에셋 만들기 (블렌더 5.2, 화면 없이 실행)
#   blender -b --factory-startup -P v2-assets/build_han.py -- <kenney 압축 푼 폴더> <출력 glb> [미리보기 png 폴더]
# 뼈대(뼈 이름·계층)는 Kenney "Animated Characters Protagonists"(CC0)의 것을 우리 비율로 옮겨 쓴다. 동작은 이 스크립트가 만든다.
# 좌표: 블렌더 Z 위, -Y 앞. 바닥 z=0. 게임(three.js) 좌표로는 y = z, z = -y.
import bpy, bmesh, sys, math, os
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index("--") + 1:]
KEN, OUT = argv[0], argv[1]
PREV = argv[2] if len(argv) > 2 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

# ---------------------------------------------------------------- 부위 번호 (팔레트 칸)
PART = dict(skin=0, shirt=1, cuff=2, pants=3, belt=4, buckle=5, shoe=6, sole=7, collar=8, hair=9, strap=10, card=11)

def new_obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    scn.collection.objects.link(ob)
    return ob

def ellipsoid(bm, c, r, rot=(0, 0, 0), seg=(24, 16)):
    g = bmesh.ops.create_uvsphere(bm, u_segments=seg[0], v_segments=seg[1], radius=1)
    M = Matrix.Translation(Vector(c)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((r[0], r[1], r[2], 1))
    bmesh.ops.transform(bm, matrix=M, verts=g["verts"])

def capsule(bm, a, b, ra, rb, seg=20):
    a, b = Vector(a), Vector(b)
    d = b - a
    L = d.length
    g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=ra, radius2=rb, depth=L)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    M = Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=M, verts=g["verts"])
    ellipsoid(bm, a, (ra, ra, ra), seg=(seg, 12))
    ellipsoid(bm, b, (rb, rb, rb), seg=(seg, 12))

def torus(bm, c, R, r, sy=1.0, axis="Z", seg=(32, 10)):
    verts = []
    for i in range(seg[0]):
        u = i / seg[0] * 2 * math.pi
        for j in range(seg[1]):
            v = j / seg[1] * 2 * math.pi
            x = (R + r * math.cos(v)) * math.cos(u)
            y = (R + r * math.cos(v)) * math.sin(u) * sy
            z = r * math.sin(v)
            p = Vector((x, y, z)) if axis == "Z" else Vector((z, y, x)) if axis == "X" else Vector((x, z, y))
            verts.append(bm.verts.new(Vector(c) + p))
    for i in range(seg[0]):
        for j in range(seg[1]):
            a = verts[i * seg[1] + j]; b = verts[((i + 1) % seg[0]) * seg[1] + j]
            c2 = verts[((i + 1) % seg[0]) * seg[1] + (j + 1) % seg[1]]; d = verts[i * seg[1] + (j + 1) % seg[1]]
            bm.faces.new((a, b, c2, d))

def lathe_ell(bm, prof, z0, z1, sx, sy, seg=40):
    """세로 회전체(타원 단면). prof: [(t, r)] t 0..1"""
    def rad(t):
        for i in range(1, len(prof)):
            if t <= prof[i][0]:
                t0, r0 = prof[i - 1]; t1, r1 = prof[i]
                return r0 + (r1 - r0) * (t - t0) / (t1 - t0)
        return prof[-1][1]
    rings = []
    N = 24
    for k in range(N + 1):
        t = k / N
        z = z0 + (z1 - z0) * t
        r = rad(t)
        ring = [bm.verts.new((math.cos(i / seg * 2 * math.pi) * r * sx, math.sin(i / seg * 2 * math.pi) * r * sy, z)) for i in range(seg)]
        rings.append(ring)
    for k in range(N):
        for i in range(seg):
            bm.faces.new((rings[k][i], rings[k][(i + 1) % seg], rings[k + 1][(i + 1) % seg], rings[k + 1][i]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

# ---------------------------------------------------------------- 몸 (T자 자세)
parts = {}   # 이름 -> (object, 부위 번호)
def part(name, pid, build):
    bm = bmesh.new(); build(bm); ob = new_obj(name, bm); parts[name] = (ob, pid); return ob

PROF = [(0, .15), (.06, .185), (.22, .19), (.45, .174), (.68, .184), (.86, .186), (.95, .16), (1, .09)]
part("torso", PART["shirt"], lambda bm: lathe_ell(bm, PROF, .84, 1.38, 1.05, .66))   # 덩어리로 다듬으면 살짝 줄어들어 조금 크게
part("pelvis", PART["pants"], lambda bm: ellipsoid(bm, (0, 0, .865), (.162, .111, .093)))
part("neck", PART["skin"], lambda bm: capsule(bm, (0, 0, 1.33), (0, 0, 1.44), .05, .048))
for s, side in ((1, "L"), (-1, "R")):
    part("arm" + side, PART["shirt"], lambda bm, s=s: (capsule(bm, (s * .19, 0, 1.285), (s * .44, 0, 1.27), .056, .051),
                                                      capsule(bm, (s * .44, 0, 1.27), (s * .655, 0, 1.256), .051, .045)))
    part("cuff" + side, PART["cuff"], lambda bm, s=s: torus(bm, (s * .638, 0, 1.257), .044, .011, axis="X", seg=(24, 8)))
    part("hand" + side, PART["skin"], lambda bm, s=s: (ellipsoid(bm, (s * .714, -.004, 1.25), (.07, .056, .04), rot=(0, s * .05, 0)),
                                                       capsule(bm, (s * .685, -.03, 1.25), (s * .718, -.07, 1.246), .02, .017, seg=14)))
    part("thigh" + side, PART["pants"], lambda bm, s=s: capsule(bm, (s * .1, 0, .87), (s * .1, -.004, .48), .084, .07))
    part("shin" + side, PART["pants"], lambda bm, s=s: capsule(bm, (s * .1, -.004, .48), (s * .1, .006, .11), .07, .058))
    part("shoe" + side, PART["shoe"], lambda bm, s=s: ellipsoid(bm, (s * .1, -.055, .078), (.068, .118, .05)))
    part("sole" + side, PART["sole"], lambda bm, s=s: ellipsoid(bm, (s * .1, -.055, .03), (.072, .128, .026)))
    part("collar" + side, PART["collar"], lambda bm, s=s: ellipsoid(bm, (s * .05, -.092, 1.36), (.056, .036, .014), rot=(math.radians(-40), s * math.radians(-14), s * math.radians(-30))))
part("belt", PART["belt"], lambda bm: torus(bm, (0, 0, .9), .19, .017, sy=.66, seg=(40, 8)))
part("buckle", PART["buckle"], lambda bm: ellipsoid(bm, (0, -.128, .9), (.028, .012, .02), seg=(12, 8)))

def join_remesh(name, objs, voxel, smooth_iter, target_tris):
    for o in bpy.context.selected_objects: o.select_set(False)
    dup = []
    for o in objs:
        c = o.copy(); c.data = o.data.copy(); scn.collection.objects.link(c); dup.append(c)
    for o in dup: o.select_set(True)
    bpy.context.view_layer.objects.active = dup[0]
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    m = ob.modifiers.new("rm", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel
    bpy.ops.object.modifier_apply(modifier=m.name)
    if smooth_iter:
        m = ob.modifiers.new("sm", "SMOOTH"); m.factor = .5; m.iterations = smooth_iter
        bpy.ops.object.modifier_apply(modifier=m.name)
    n = len(ob.data.polygons) * 2
    if n > target_tris:
        m = ob.modifiers.new("dc", "DECIMATE"); m.ratio = target_tris / n
        bpy.ops.object.modifier_apply(modifier=m.name)
    for p in ob.data.polygons: p.use_smooth = True
    return ob

def paint_parts(ob, srcs):
    """면마다 가장 가까운 원래 부위의 번호를 UV(팔레트 칸)로 적는다"""
    dg = bpy.context.evaluated_depsgraph_get()
    trees = [(BVHTree.FromObject(o, dg), pid) for o, pid in srcs]
    uv = ob.data.uv_layers.new(name="UVMap")
    for poly in ob.data.polygons:
        c = poly.center
        best, bid = 1e9, 0
        for t, pid in trees:
            hit = t.find_nearest(c)
            if hit[0] is not None and hit[3] < best: best, bid = hit[3], pid
        u = (bid + .5) / 16
        for li in poly.loop_indices: uv.data[li].uv = (u, .5)

def solid_uv(ob, pid):
    uv = ob.data.uv_layers.new(name="UVMap")
    for l in uv.data: l.uv = ((pid + .5) / 16, .5)

body_src = [parts[k] for k in parts]
body = join_remesh("Body", [o for o, _ in body_src], .0085, 4, 9000)
paint_parts(body, body_src)
for o, _ in body_src: bpy.data.objects.remove(o)
parts.clear()

# ---------------------------------------------------------------- 머리 (얼굴 그림은 게임에서 붙인다)
HC = Vector((0, 0, 1.584))   # 머리 중심, 반지름 .182
bm = bmesh.new()
ellipsoid(bm, HC, (.182, .182, .182), seg=(40, 28))
for s in (1, -1):
    ellipsoid(bm, HC + Vector((s * .177, .006, -.017)), (.025, .034, .042), seg=(16, 12))
head = new_obj("HeadMesh", bm)
for p in head.data.polygons: p.use_smooth = True
solid_uv(head, PART["skin"])

# ---------------------------------------------------------------- 머리카락: 덮개 + 다발을 한 덩어리로
def lock(bm, d0, d1, R, w0, w1, thick, n=14, bulge=0.0):
    """머리 곡면을 따라가는 다발. d0→d1 방향(머리 중심 기준 단위벡터), 반지름 R(시작)→R(끝)"""
    d0, d1 = Vector(d0).normalized(), Vector(d1).normalized()
    rings = []
    seg = 10
    for k in range(n + 1):
        t = k / n
        dirv = d0.slerp(d1, t) if d0.angle(d1) > 1e-4 else d0
        Rk = R[0] + (R[1] - R[0]) * t + bulge * math.sin(t * math.pi)
        c = HC + dirv * Rk
        tang = (d0.slerp(d1, min(1, t + .02)) - d0.slerp(d1, max(0, t - .02))).normalized()
        side = tang.cross(dirv).normalized()
        w = (w0 + (w1 - w0) * t) * max(.04, (1 - t)) ** .7 * min(1, (t + .12) / .4) ** .5   # 위는 둥글게, 끝은 뾰족하게
        th = thick * (1 - .7 * t)
        ring = []
        for i in range(seg):
            a = i / seg * 2 * math.pi
            ring.append(bm.verts.new(c + side * math.cos(a) * w + dirv * math.sin(a) * th))
        rings.append(ring)
    for k in range(n):
        for i in range(seg):
            bm.faces.new((rings[k][i], rings[k][(i + 1) % seg], rings[k + 1][(i + 1) % seg], rings[k + 1][i]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

def sph(theta_deg, phi_deg):
    """머리 중심에서 본 방향: theta 위에서부터 각도, phi 앞(-Y)에서 왼쪽(+X)으로"""
    t, p = math.radians(theta_deg), math.radians(phi_deg)
    return Vector((math.sin(t) * math.sin(p), -math.sin(t) * math.cos(p), math.cos(t)))

bm = bmesh.new()
# 덮개: 머리보다 조금 큰 구. 정수리 쪽을 조금 더 부풀린다
ellipsoid(bm, HC + Vector((0, .014, .018)), (.19, .2, .192), seg=(40, 28))
ellipsoid(bm, HC + Vector((.01, .03, .13)), (.14, .15, .085))
hair_cap = new_obj("hairCap", bm)
# 머리 선 아래를 잘라 낸다: 앞은 이마 위(+.12), 옆은 귀 위(0), 뒤는 목덜미(-.12). 머리 중심을 지나는 기울어진 평면
cut = bmesh.new()
bmesh.ops.create_cube(cut, size=1)
bmesh.ops.transform(cut, matrix=Matrix.Translation(HC) @ Euler((math.radians(-32), 0, 0)).to_matrix().to_4x4() @ Matrix.Translation((0, 0, -.5)) @ Matrix.Diagonal((2, 2, 1, 1)), verts=cut.verts)
cut_ob = new_obj("hairCut", cut)
m = hair_cap.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cut_ob; m.solver = "EXACT"
bpy.context.view_layer.objects.active = hair_cap
bpy.ops.object.modifier_apply(modifier=m.name)
bpy.data.objects.remove(cut_ob)

bm = bmesh.new()
# 앞머리: 캐릭터 왼쪽(+X) 가르마에서 오른쪽(-X)으로 쓸어 넘긴 굵은 다발. 끝이 이마선을 만든다
for (t0, p0, t1, p1, w, th) in [
        (22, 34, 74, 8, .046, .03), (24, 12, 77, -14, .05, .032), (30, -10, 76, -36, .046, .03),
        (38, -30, 78, -56, .042, .028), (48, -50, 84, -72, .036, .024), (30, 52, 70, 34, .036, .024), (42, 66, 78, 60, .03, .02)]:
    lock(bm, sph(t0, p0), sph(t1, p1), (.192, .19), w, w * .75, th, bulge=.016)
# 옆머리: 귀 위를 덮고 뒤로 넘긴 다발
for s in (1, -1):
    for (t0, p0, t1, p1) in [(52, 78, 92, 96), (58, 100, 96, 122)]:
        lock(bm, sph(t0, s * p0), sph(t1, s * p1), (.19, .186), .04, .03, .022, bulge=.008)
# 뒷머리: 목덜미 쪽 끝이 뾰족한 다발
for p in (-142, -162, 180, 162, 142):
    lock(bm, sph(70, p), sph(116, p), (.198, .182), .05, .036, .024, bulge=.01)
locks = new_obj("hairLocks", bm)

hair = join_remesh("Hair", [hair_cap, locks], .0042, 1, 7000)
solid_uv(hair, PART["hair"])
for o in (hair_cap, locks): bpy.data.objects.remove(o)

# ---------------------------------------------------------------- 사원증 줄과 카드 (주인공 표시)
def torso_front_y(z, x):
    t = (z - .84) / .54
    for i in range(1, len(PROF)):
        if t <= PROF[i][0]:
            t0, r0 = PROF[i - 1]; t1, r1 = PROF[i]; r = r0 + (r1 - r0) * (t - t0) / (t1 - t0); break
    else: r = PROF[-1][1]
    k = max(0.0, 1 - (x / r) ** 2)
    return -.64 * r * math.sqrt(k)

bm = bmesh.new()
def ribbon(pts, w):
    vs = []
    for i, p in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        d = (b - a).normalized(); side = d.cross(Vector((0, -1, 0))).normalized()
        out = Vector((0, -.004, 0))
        vs.append((bm.verts.new(p + side * w + out), bm.verts.new(p - side * w + out), bm.verts.new(p + side * w), bm.verts.new(p - side * w)))
    for i in range(len(vs) - 1):
        a, b = vs[i], vs[i + 1]
        bm.faces.new((a[0], a[1], b[1], b[0])); bm.faces.new((a[3], a[2], b[2], b[3]))
for s in (1, -1):
    pts = []
    for k in range(9):
        t = k / 8; z = 1.36 - t * .2; x = s * (.055 * (1 - t) + .004)
        pts.append(Vector((x, torso_front_y(z, x) - .006, z)))
    ribbon(pts, .006)
strap = new_obj("Strap", bm)
solid_uv(strap, PART["strap"])
bm = bmesh.new()
ellipsoid(bm, (0, torso_front_y(1.11, 0) - .012, 1.115), (.03, .008, .04), seg=(12, 8))
card = new_obj("Card", bm)
solid_uv(card, PART["card"])

# ---------------------------------------------------------------- 뼈대: Kenney 것을 들여와 우리 비율로 옮긴다
bpy.ops.import_scene.gltf(filepath=os.path.join(KEN, "Models", "GLB format", "character-medium.glb"))
arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
for o in list(bpy.data.objects):
    if o.type == "MESH" and (o.parent == arm or o.name.startswith("Icosphere")): bpy.data.objects.remove(o)
arm.name = "Rig"

J = {
    "HipsCtrl": ((0, 0, .95), (0, 0, .86)), "Hips": ((0, 0, .86), (0, 0, .95)),
    "Spine": ((0, 0, .95), (0, -.004, 1.07)), "Chest": ((0, -.004, 1.07), (0, -.004, 1.19)), "UpperChest": ((0, -.004, 1.19), (0, 0, 1.33)),
    "Neck": ((0, 0, 1.33), (0, 0, 1.42)), "Head": ((0, 0, 1.42), (0, 0, 1.78)),
}
for s, S in ((1, "Left"), (-1, "Right")):
    J.update({
        S + "Shoulder": ((s * .035, 0, 1.31), (s * .19, 0, 1.285)), S + "Arm": ((s * .19, 0, 1.285), (s * .44, 0, 1.27)),
        S + "ForeArm": ((s * .44, 0, 1.27), (s * .66, 0, 1.256)), S + "Hand": ((s * .66, 0, 1.256), (s * .715, 0, 1.251)),
        S + "HandIndex1": ((s * .715, 0, 1.251), (s * .74, 0, 1.249)), S + "HandIndex2": ((s * .74, 0, 1.249), (s * .76, 0, 1.246)),
        S + "HandIndex3": ((s * .76, 0, 1.246), (s * .782, 0, 1.242)),
        S + "HandThumb1": ((s * .683, -.028, 1.25), (s * .7, -.05, 1.248)), S + "HandThumb2": ((s * .7, -.05, 1.248), (s * .716, -.07, 1.245)),
        S + "UpLeg": ((s * .1, 0, .87), (s * .1, -.004, .48)), S + "Leg": ((s * .1, -.004, .48), (s * .1, .006, .1)),
        S + "Foot": ((s * .1, .006, .1), (s * .1, -.075, .035)), S + "Toes": ((s * .1, -.075, .035), (s * .1, -.165, .025)),
    })
bpy.context.view_layer.objects.active = arm
for o in bpy.context.selected_objects: o.select_set(False)
arm.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
eb = arm.data.edit_bones
for b in eb: b.use_connect = False
for b in list(eb):
    if b.name not in J: eb.remove(b)
for n, (h, t) in J.items():
    b = eb[n]; roll = b.roll; b.head = h; b.tail = t; b.roll = roll
bpy.ops.object.mode_set(mode="OBJECT")
arm.data.bones["HipsCtrl"].use_deform = False

# ---------------------------------------------------------------- 입히기
def bind_auto(ob):
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")

def bind_rigid(ob, bone):
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_NAME")
    vg = ob.vertex_groups[bone]
    vg.add([v.index for v in ob.data.vertices], 1.0, "REPLACE")

bind_auto(body)
bind_rigid(head, "Head"); bind_rigid(hair, "Head")
bind_rigid(strap, "UpperChest"); bind_rigid(card, "Chest")

# ---------------------------------------------------------------- 동작: 관절 위치를 부드럽게 움직이고 뼈가 그쪽을 바라보게 한 뒤 굽는다
FPS = 24
scn.render.fps = FPS
V = Vector
def ik2(a, c, L1, L2, pole):
    """두 마디 팔다리: 시작 a, 끝 c, 관절이 pole 쪽으로 굽는다. (관절, 고친 끝) 을 돌려준다"""
    d = c - a; dist = min(max(d.length, abs(L1 - L2) + 1e-3), L1 + L2 - 1e-3); n = d.normalized(); c = a + n * dist
    x = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist); h = math.sqrt(max(0.0, L1 * L1 - x * x))
    pp = (pole - n * pole.dot(n)).normalized()
    return a + n * x + pp * h, c
ARM_L, FORE_L, THIGH_L, SHIN_L = .2504, .2205, .39, .38
def body_pose(root, lean=0.0, breath=0.0, nod=0.0, turn=0.0):
    """몸통·머리 목표점. root 는 HipsCtrl 머리(서 있으면 z .95)"""
    P = {"root": root}
    up = lambda dz, fy: root + V((turn * dz * .3, -fy, dz))
    P["spine"] = up(.12, .004 + lean * .12)
    P["chest"] = up(.24, .006 + lean * .24 + breath * .004)
    P["uchest"] = up(.38, .004 + lean * .38 + breath * .006)
    P["neck"] = up(.47, .006 + lean * .47)
    P["head"] = up(.83, .01 + lean * .6 + nod)
    return P
def shoulder(root, s, lean=0.0): return root + V((s * .19, -lean * .33, .335))
def arm_to(P, s, root, wrist, tip, pole, lean=0.0):
    k = "L" if s > 0 else "R"; sh = shoulder(root, s, lean)
    el, wr = ik2(sh, wrist, ARM_L, FORE_L, pole)
    P["elbow" + k], P["wrist" + k], P["hand" + k] = el, wr, wr + (tip - wrist)
def leg_to(P, s, root, ankle, ball, toe, pole=V((0, -1, .2))):
    k = "L" if s > 0 else "R"; hip = root + V((s * .1, 0, -.08))
    kn, an = ik2(hip, ankle, THIGH_L, SHIN_L, pole)
    P["knee" + k], P["ankle" + k], P["ball" + k], P["toe" + k] = kn, an, ball + (an - ankle), toe + (an - ankle)
def flat_foot(s, y=0.0, z=0.0, x=.1):
    return V((s * x, .006 + y, .1 + z)), V((s * x, -.075 + y, .035 + z)), V((s * x, -.165 + y, .025 + z))

def pose_idle(u, strap=False):
    w = u * 2 * math.pi
    root = V((.009 * math.sin(w), 0, .947 + .003 * math.sin(2 * w)))
    P = body_pose(root, lean=.01, breath=math.sin(2 * w), nod=.006 * math.sin(w + .8), turn=.0)
    for s in (1, -1):
        leg_to(P, s, root, *flat_foot(s))
        if strap and s < 0:
            wr = V((-.27, -.13, 1.63)); arm_to(P, s, root, wr, wr + V((.005, -.01, .07)), V((-1, .5, -.4)))
        else:
            sh = shoulder(root, s)
            wr = sh + V((s * .075, -.035 + .012 * math.sin(w - .7), -.445))
            arm_to(P, s, root, wr, wr + V((s * .004, -.014, -.06)), V((s * .35, 1, 0)))
    return P

def pose_walk(u):
    p = u * 2 * math.pi
    root = V((.016 * math.sin(p), 0, .925 + .014 * math.cos(2 * (p - math.pi / 2))))
    P = body_pose(root, lean=.035, breath=0, nod=-.004 * math.cos(2 * (p - math.pi / 2)), turn=.0)
    for s, ph in ((1, 0.0), (-1, .5)):
        uu = (u + ph) % 1.0
        if uu < .5:   # 땅을 딛는 동안 앞→뒤로
            y = -.17 + .34 * (uu / .5); lift = 0.0
            heel = max(0.0, (uu - .36) / .14) * .045
        else:         # 들어서 앞으로
            t = (uu - .5) / .5; sm = t * t * (3 - 2 * t)
            y = .17 - .34 * sm; lift = .08 * math.sin(math.pi * t); heel = .045 * max(0.0, 1 - t * 4)
        an, ba, to = flat_foot(s, y, lift)
        an = an + V((0, .0, heel)); ba = ba + V((0, 0, heel * .15))
        leg_to(P, s, root, an, ba, to)
        sh = shoulder(root, s, .035)
        swing = .12 * math.cos(p) * (1 if s > 0 else -1)
        wr = sh + V((s * .075, -.03 + swing, -.44 + .02 * abs(swing) / .12))
        arm_to(P, s, root, wr, wr + V((s * .004, -.016 + swing * .2, -.06)), V((s * .35, 1, 0)), .035)
    return P

def pose_sit(u):
    w = u * 2 * math.pi
    root = V((0, .07, .615 + .002 * math.sin(2 * w)))
    P = body_pose(root, lean=-.02, breath=math.sin(2 * w), nod=.006 * math.sin(w + .8))
    for s in (1, -1):
        leg_to(P, s, root, *flat_foot(s, -.3, 0, .11), pole=V((0, -1, .6)))
        wr = V((s * .16, -.2, .585)); arm_to(P, s, root, wr, wr + V((s * .01, -.06, -.012)), V((s * .5, 1, .2)))
    return P

TRACK = {"Spine": "spine", "Chest": "chest", "UpperChest": "uchest", "Neck": "neck", "Head": "head"}
for S, k in (("Left", "L"), ("Right", "R")):
    TRACK.update({S + "Arm": "elbow" + k, S + "ForeArm": "wrist" + k, S + "Hand": "hand" + k,
                  S + "UpLeg": "knee" + k, S + "Leg": "ankle" + k, S + "Foot": "ball" + k, S + "Toes": "toe" + k})

def make_action(name, frames, posefn):
    ad = arm.animation_data or arm.animation_data_create(); ad.action = None
    before = set(bpy.data.actions.keys())
    E = {}
    for f in range(frames + 1):
        for k, v in posefn(f / frames).items():
            if k not in E:
                E[k] = bpy.data.objects.new("e_" + k, None); scn.collection.objects.link(E[k])
            E[k].location = v; E[k].keyframe_insert("location", frame=f)
    c = arm.pose.bones["HipsCtrl"].constraints.new("COPY_LOCATION"); c.target = E["root"]
    for bn, k in TRACK.items():
        c = arm.pose.bones[bn].constraints.new("DAMPED_TRACK"); c.target = E[k]; c.track_axis = "TRACK_Y"
    bpy.context.view_layer.objects.active = arm
    for o in bpy.context.selected_objects: o.select_set(False)
    arm.select_set(True)
    bpy.ops.object.mode_set(mode="POSE"); bpy.ops.pose.select_all(action="SELECT")
    bpy.ops.nla.bake(frame_start=0, frame_end=frames, only_selected=True, visual_keying=True, clear_constraints=True, use_current_action=False, bake_types={"POSE"})
    bpy.ops.object.mode_set(mode="OBJECT")
    act = arm.animation_data.action; act.use_fake_user = True
    for e in E.values(): bpy.data.objects.remove(e)
    for n in set(bpy.data.actions.keys()) - before:
        if bpy.data.actions[n] is not act: bpy.data.actions.remove(bpy.data.actions[n])
    act.name = name
    return act

def use_action(act):
    ad = arm.animation_data or arm.animation_data_create()
    ad.action = act
    if act is not None and hasattr(ad, "action_slot") and len(act.slots): ad.action_slot = act.slots[0]

idle = make_action("Idle", 72, pose_idle)
walk = make_action("Walk", 24, pose_walk)
hold = make_action("HoldStrap", 72, lambda u: pose_idle(u, strap=True))
sit = make_action("Sit", 72, pose_sit)
use_action(idle)
for a in list(bpy.data.actions):
    if a not in (idle, walk, hold, sit): bpy.data.actions.remove(a)
# ---------------------------------------------------------------- 미리보기 (확인용)
if PREV:
    os.makedirs(PREV, exist_ok=True)
    scn.render.engine = "BLENDER_WORKBENCH"
    scn.display.shading.light = "STUDIO"; scn.display.shading.color_type = "OBJECT"
    scn.render.resolution_x, scn.render.resolution_y = 900, 900
    for ob, c in ((body, (.66, .78, .91, 1)), (head, (1, .89, .77, 1)), (hair, (.15, .14, .14, 1)), (strap, (1, 1, 1, 1)), (card, (1, 1, 1, 1))): ob.color = c
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); scn.collection.objects.link(cam); scn.camera = cam
    cam.data.type = "ORTHO"; cam.data.ortho_scale = 2.0
    for act, fr, tag in ((idle, 18, "idle"), (walk, 0, "walk0"), (walk, 6, "walk6"), (walk, 12, "walk12"), (walk, 18, "walk18"), (hold, 18, "hold"), (sit, 18, "sit")):
        use_action(act)
        scn.frame_set(fr)
        for ang, nm in ((0, "front"), (90, "side")):
            a = math.radians(ang); cam.location = (6 * math.sin(a), -6 * math.cos(a), .9); cam.rotation_euler = (math.radians(90), 0, a)
            scn.render.filepath = os.path.join(PREV, f"{tag}_{nm}.png"); bpy.ops.render.render(write_still=True)
    use_action(idle)
    cam.data.ortho_scale = .6
    for ang, nm in ((0, "front"), (90, "side"), (180, "back"), (35, "q")):
        a = math.radians(ang); cam.location = (6 * math.sin(a), -6 * math.cos(a), 1.6); cam.rotation_euler = (math.radians(90), 0, a)
        scn.frame_set(0); scn.render.filepath = os.path.join(PREV, f"head_{nm}.png"); bpy.ops.render.render(write_still=True)

# ---------------------------------------------------------------- 내보내기
for o in list(bpy.data.objects):
    if o.type in ("MESH", "ARMATURE"): continue
    bpy.data.objects.remove(o)
for o in bpy.context.selected_objects: o.select_set(False)
for o in (arm, body, head, hair, strap, card): o.select_set(True)
for o in [o for o, _ in parts.values()]:
    if o.name in bpy.data.objects: bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_animations=True, export_animation_mode="ACTIONS",
                          export_skins=True, export_yup=True, export_texcoords=True, export_normals=True, export_materials="NONE",
                          export_force_sampling=True, export_optimize_animation_size=False)
print("DONE", {o.name: len(o.data.polygons) for o in (body, head, hair, strap, card)}, [a.name for a in bpy.data.actions])
