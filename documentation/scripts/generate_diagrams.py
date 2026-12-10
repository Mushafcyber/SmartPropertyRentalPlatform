"""Generate the report diagrams with Pillow (no Graphviz required)."""
from __future__ import annotations

import math
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "diagrams")
os.makedirs(OUT, exist_ok=True)

W, H = 1800, 1120
BG = "#fbfaf7"
INK = "#17252a"
MUTED = "#52616b"
TEAL = "#0f5c5c"
TEAL_LIGHT = "#e3f1ef"
AMBER = "#e9a23b"
AMBER_LIGHT = "#fdf2df"
BLUE = "#2f5d8a"
BLUE_LIGHT = "#e8eff7"
ROSE = "#9b3d54"
ROSE_LIGHT = "#f8e9ed"
LINE = "#7a8b94"

FONT_DIR = r"C:\Windows\Fonts"
REG = os.path.join(FONT_DIR, "segoeui.ttf")
BOLD = os.path.join(FONT_DIR, "segoeuib.ttf")
MONO = os.path.join(FONT_DIR, "consola.ttf")


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(BOLD if bold else REG, size)


def new_canvas(title: str, subtitle: str = "") -> tuple[Image.Image, ImageDraw.ImageDraw]:
    image = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, W, 86), fill=TEAL)
    draw.text((55, 24), title, font=font(34, True), fill="#ffffff")
    if subtitle:
        draw.text((W - 55, 34), subtitle, font=font(20), fill="#d7ece9", anchor="ra")
    return image, draw


def wrap(draw: ImageDraw.ImageDraw, value: str, max_width: int, fnt) -> list[str]:
    words = value.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if draw.textlength(candidate, font=fnt) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def text(draw, xy, value, size=22, bold=False, fill=INK, anchor="la"):
    draw.multiline_text(xy, value, font=font(size, bold), fill=fill, anchor=anchor, spacing=7)


def box(
    draw,
    x,
    y,
    w,
    h,
    title,
    lines=None,
    fill="#ffffff",
    outline=TEAL,
    title_color=TEAL,
    body_color=MUTED,
    title_size=23,
    body_size=19,
    width=3,
):
    draw.rounded_rectangle((x, y, x + w, y + h), radius=18, fill=fill, outline=outline, width=width)
    draw.text((x + 20, y + 16), title, font=font(title_size, True), fill=title_color)
    body_y = y + 16 + title_size + 16
    for line in lines or []:
        for wrapped in wrap(draw, line, w - 40, font(body_size)):
            if body_y + body_size > y + h - 12:
                return
            draw.text((x + 20, body_y), wrapped, font=font(body_size), fill=body_color)
            body_y += body_size + 6


def actor(draw, x, y, label, color=TEAL):
    draw.ellipse((x - 16, y - 62, x + 16, y - 30), outline=color, width=4, fill="#ffffff")
    draw.line((x, y - 30, x, y + 18), fill=color, width=4)
    draw.line((x - 30, y - 12, x + 30, y - 12), fill=color, width=4)
    draw.line((x, y + 18, x - 24, y + 54), fill=color, width=4)
    draw.line((x, y + 18, x + 24, y + 54), fill=color, width=4)
    draw.text((x, y + 70), label, font=font(21, True), fill=color, anchor="ma")


def arrow(draw, start, end, color=LINE, width=3, label=None, label_pos=0.5, label_offset=(0, -16), dashed=False):
    x1, y1 = start
    x2, y2 = end
    if dashed:
        length = math.hypot(x2 - x1, y2 - y1)
        step = 14
        for i in range(0, int(length), step * 2):
            a = i / length
            b = min(1, (i + step) / length)
            draw.line((x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b), fill=color, width=width)
    else:
        draw.line((x1, y1, x2, y2), fill=color, width=width)
    angle = math.atan2(y2 - y1, x2 - x1)
    head = 13
    draw.polygon(
        [
            (x2, y2),
            (x2 - head * math.cos(angle - 0.42), y2 - head * math.sin(angle - 0.42)),
            (x2 - head * math.cos(angle + 0.42), y2 - head * math.sin(angle + 0.42)),
        ],
        fill=color,
    )
    if label:
        lx = x1 + (x2 - x1) * label_pos + label_offset[0]
        ly = y1 + (y2 - y1) * label_pos + label_offset[1]
        draw.text((lx, ly), label, font=font(18), fill=MUTED, anchor="ma")


def diamond(draw, cx, cy, w, h, label, fill=AMBER_LIGHT, outline=AMBER):
    draw.polygon(
        [(cx, cy - h // 2), (cx + w // 2, cy), (cx, cy + h // 2), (cx - w // 2, cy)],
        fill=fill,
        outline=outline,
        width=3,
    )
    lines = wrap(draw, label, w - 34, font(18, True))
    total = len(lines) * 23
    yy = cy - total / 2
    for line in lines:
        draw.text((cx, yy), line, font=font(18, True), fill=INK, anchor="ma")
        yy += 23


def save(image, name):
    path = os.path.join(OUT, name)
    image.save(path, "PNG", optimize=True)
    print("wrote", path)


# 1. System architecture -----------------------------------------------------
def architecture():
    image, d = new_canvas("System architecture", "Smart Property Rental and Community Platform")
    text(d, (55, 118), "Presentation tier", 22, True, TEAL)
    box(d, 55, 155, 510, 185, "React 18 SPA", ["Vite build, React Router 6", "Bootstrap 5, Context API", "Tenant / owner / admin areas"], fill=TEAL_LIGHT)
    box(d, 610, 155, 510, 185, "Axios API client", ["baseURL http://localhost:3000/api", "Bearer JWT interceptor", "Central error normaliser"], fill="#ffffff")
    box(d, 1165, 155, 580, 185, "Browser features", ["Responsive layout, forms", "Protected routes and role menus", "Uploads rendered from /uploads"], fill="#ffffff")

    text(d, (55, 388), "Application tier — NestJS 10", 22, True, TEAL)
    modules = [
        ("Auth & users", "JWT, bcrypt, roles"),
        ("Properties", "CRUD, images, search"),
        ("Enquiries", "tenant → owner routing"),
        ("Community", "posts, comments, moderation"),
        ("Recommendations", "weighted scoring"),
        ("Admin & reports", "stats, audit, PDF"),
    ]
    for i, (name, sub) in enumerate(modules):
        col = i % 3
        row = i // 3
        x = 55 + col * 575
        y = 430 + row * 145
        box(d, x, y, 540, 118, name, [sub], fill="#ffffff", title_size=22, body_size=18)
    box(d, 55, 725, 1690, 78, "Cross-cutting", ["ValidationPipe (whitelist + transform)  •  Passport JWT guard  •  Roles guard  •  ownership checks  •  global exception filter  •  CORS allow-list"], fill="#f3f6f6", outline=LINE, title_color=BLUE, title_size=20, body_size=18)

    text(d, (55, 848), "Data tier", 22, True, TEAL)
    box(d, 55, 885, 820, 155, "PostgreSQL 13+", ["13 tables, FK constraints, unique indexes", "TypeORM 0.3 repositories and transactions", "Partial index uq_pending_enquiry"], fill=BLUE_LIGHT, outline=BLUE, title_color=BLUE)
    box(d, 925, 885, 820, 155, "File storage", ["backend/uploads/<uuid>.<ext>", "JPEG / PNG / WEBP, max 2 MB", "Magic-byte validation and cleanup"], fill="#ffffff", outline=BLUE, title_color=BLUE)

    arrow(d, (470, 340), (470, 425), label="HTTPS / JSON", label_offset=(0, -4))
    arrow(d, (865, 340), (865, 425), label="controllers", label_offset=(0, -4))
    arrow(d, (1455, 340), (1455, 425), label="static files", label_offset=(0, -4))
    arrow(d, (305, 800), (305, 880), label="SQL", label_offset=(0, -4))
    arrow(d, (1100, 800), (1200, 880), label="disk I/O", label_offset=(0, -4))
    save(image, "01-system-architecture.png")


# 2. Use case ---------------------------------------------------------------
def use_cases():
    image, d = new_canvas("Use case diagram", "Actors and primary system functions")
    d.rounded_rectangle((520, 120, 1730, 1040), radius=26, outline=TEAL, width=4, fill="#ffffff")
    d.text((1125, 145), "Smart Rental Platform", font=font(26, True), fill=TEAL, anchor="ma")
    items = [
        (620, 205, 460, 70, "Register / log in"),
        (620, 300, 460, 70, "Browse, search and filter listings"),
        (620, 395, 460, 70, "View property details"),
        (620, 490, 460, 70, "Save favourites"),
        (620, 585, 460, 70, "Submit and track enquiries"),
        (620, 680, 460, 70, "Set recommendation preferences"),
        (620, 775, 460, 70, "Post and comment in community"),
        (1180, 205, 480, 70, "Create / edit own listings"),
        (1180, 300, 480, 70, "Upload listing images"),
        (1180, 395, 480, 70, "Accept / reject enquiries"),
        (1180, 490, 480, 70, "View owner dashboard"),
        (1180, 585, 480, 70, "Report content"),
        (1180, 680, 480, 70, "Moderate users and content"),
        (1180, 775, 480, 70, "View stats, audit log, PDF"),
    ]
    for x, y, w, h, label in items:
        d.rounded_rectangle((x, y, x + w, y + h), radius=35, fill=TEAL_LIGHT if x < 1000 else AMBER_LIGHT, outline=TEAL if x < 1000 else AMBER, width=2)
        d.text((x + w / 2, y + h / 2), label, font=font(20), fill=INK, anchor="mm")

    actor(d, 250, 260, "Tenant")
    actor(d, 250, 590, "Owner")
    actor(d, 250, 900, "Administrator")

    tenant_targets = [(620, 240), (620, 335), (620, 430), (620, 525), (620, 620), (620, 715), (620, 810)]
    for tx, ty in tenant_targets:
        d.line((290, 260, tx, ty), fill=LINE, width=2)
    owner_targets = [(620, 240), (1180, 240), (1180, 335), (1180, 430), (1180, 525), (1180, 620)]
    for tx, ty in owner_targets:
        d.line((290, 590, tx, ty), fill=LINE, width=2)
    admin_targets = [(620, 240), (1180, 620), (1180, 715), (1180, 810)]
    for tx, ty in admin_targets:
        d.line((290, 900, tx, ty), fill=LINE, width=2)
    save(image, "02-use-case.png")


# 3. Context DFD ------------------------------------------------------------
def dfd0():
    image, d = new_canvas("Data flow diagram — level 0", "Context view")
    d.ellipse((620, 370, 1180, 700), fill=TEAL_LIGHT, outline=TEAL, width=5)
    d.text((900, 505), "Smart Rental\nPlatform", font=font(38, True), fill=TEAL, anchor="mm", align="center")
    d.text((900, 600), "P0", font=font(24, True), fill=MUTED, anchor="mm")

    actor(d, 220, 320, "Tenant")
    actor(d, 220, 720, "Owner")
    actor(d, 1580, 470, "Administrator")

    arrow(d, (280, 330), (630, 440), label="registration, search,\nfavourites, enquiries", label_offset=(-70, -52))
    arrow(d, (630, 600), (280, 720), label="ranked listings, status,\nnotifications", label_offset=(-80, 32))
    arrow(d, (300, 755), (625, 640), label="listing data, images,\nenquiry decisions", label_offset=(-60, 52))
    arrow(d, (1170, 470), (1515, 455), label="users, reports,\nstats, audit", label_offset=(0, -40))
    arrow(d, (1515, 505), (1170, 555), label="role/status changes,\nmoderation", label_offset=(0, 46))
    save(image, "03-dfd-level-0.png")


# 4. Level 1 DFD ------------------------------------------------------------
def dfd1():
    image, d = new_canvas("Data flow diagram — level 1", "Processes and data stores")
    actor(d, 130, 250, "Tenant")
    actor(d, 130, 580, "Owner")
    actor(d, 130, 900, "Admin")

    processes = [
        (300, 160, "P1  Authentication\n& profile", TEAL_LIGHT),
        (300, 340, "P2  Property\nmanagement", TEAL_LIGHT),
        (300, 520, "P3  Search &\nfavourites", TEAL_LIGHT),
        (300, 700, "P4  Enquiries &\nnotifications", TEAL_LIGHT),
        (620, 160, "P5  Community &\nmoderation", AMBER_LIGHT),
        (620, 340, "P6  Recommendation\nscoring", AMBER_LIGHT),
        (620, 520, "P7  Admin reporting\n& audit", AMBER_LIGHT),
    ]
    for x, y, label, fill in processes:
        d.ellipse((x, y, x + 250, y + 140), fill=fill, outline=TEAL if fill == TEAL_LIGHT else AMBER, width=3)
        d.text((x + 125, y + 70), label, font=font(18, True), fill=INK, anchor="mm", align="center")

    stores = [
        ("D1 users", 980, 170),
        ("D2 properties", 1240, 170),
        ("D3 favourites", 980, 300),
        ("D4 enquiries", 1240, 300),
        ("D5 preferences", 980, 430),
        ("D6 posts", 1240, 430),
        ("D7 notifications", 980, 560),
        ("D8 reports/audit", 1240, 560),
    ]
    for label, x, y in stores:
        d.rounded_rectangle((x, y, x + 230, y + 75), radius=8, fill="#ffffff", outline=BLUE, width=3)
        d.line((x, y + 25, x + 230, y + 25), fill=BLUE, width=2)
        d.text((x + 115, y + 50), label, font=font(18, True), fill=BLUE, anchor="mm")

    # actors to processes
    d.line((170, 250, 300, 230), fill=LINE, width=2)
    d.line((170, 580, 300, 590), fill=LINE, width=2)
    d.line((170, 900, 620, 590), fill=LINE, width=2)
    # processes to stores (simplified labels)
    flows = [
        ((550, 220), (980, 200), "users"),
        ((550, 400), (1240, 205), "listings"),
        ((550, 580), (980, 335), "favourites"),
        ((550, 760), (1240, 335), "enquiries"),
        ((550, 760), (980, 595), "alerts"),
        ((870, 220), (1240, 465), "posts"),
        ((870, 400), (980, 465), "prefs"),
        ((870, 400), (1240, 205), "candidates"),
        ((870, 580), (1240, 595), "reports"),
        ((870, 580), (980, 200), "roles"),
    ]
    for start, end, label in flows:
        arrow(d, start, end, label=label, label_offset=(0, -14))

    text(d, (980, 700), "All list responses use { data, meta } and all timestamps are ISO-8601.", 20, False, MUTED)
    save(image, "04-dfd-level-1.png")


# 5. ERD --------------------------------------------------------------------
def erd():
    image, d = new_canvas("Entity-relationship diagram", "13 tables")
    tables = {
        "USERS": (60, 130, ["id PK", "name, email UK", "password_hash", "role, is_active"]),
        "PROPERTIES": (500, 130, ["id PK", "owner_id FK", "title, rent, city", "type, bedrooms, status"]),
        "PROPERTY_IMAGES": (1010, 130, ["id PK", "property_id FK", "path"]),
        "AMENITIES": (1430, 130, ["id PK", "name UK"]),
        "FAVOURITES": (60, 360, ["id PK", "tenant_id FK", "property_id FK"]),
        "PROPERTY_AMENITIES": (500, 360, ["property_id PK/FK", "amenity_id PK/FK"]),
        "RENTAL_ENQUIRIES": (1010, 360, ["id PK", "tenant_id FK", "property_id FK", "status, message"]),
        "TENANT_PREFERENCES": (1430, 360, ["id PK", "tenant_id FK UK", "budget, city, type", "amenity_ids"]),
        "COMMUNITY_POSTS": (60, 620, ["id PK", "author_id FK", "title, content"]),
        "COMMENTS": (500, 620, ["id PK", "post_id FK", "author_id FK", "content"]),
        "NOTIFICATIONS": (1010, 620, ["id PK", "user_id FK", "type, message", "is_read"]),
        "REPORTS": (1430, 620, ["id PK", "reporter_id FK", "target_type/id", "status, reason"]),
        "AUDIT_LOGS": (720, 860, ["id PK", "admin_id FK", "action", "target_type/id"]),
    }
    positions = {}
    for name, (x, y, fields) in tables.items():
        w = 360
        h = 42 + len(fields) * 27
        d.rounded_rectangle((x, y, x + w, y + h), radius=10, fill="#ffffff", outline=TEAL, width=3)
        d.rectangle((x, y, x + w, y + 36), fill=TEAL)
        d.text((x + 14, y + 8), name, font=font(17, True), fill="#ffffff")
        for i, field_name in enumerate(fields):
            d.text((x + 14, y + 44 + i * 27), field_name, font=font(16), fill=INK)
        positions[name] = (x, y, w, h)

    def link(a, b, label="", side="right"):
        ax, ay, aw, ah = positions[a]
        bx, by, bw, bh = positions[b]
        if side == "right":
            start = (ax + aw, ay + ah / 2)
            end = (bx, by + bh / 2)
        elif side == "down":
            start = (ax + aw / 2, ay + ah)
            end = (bx + bw / 2, by)
        else:
            start = (ax, ay + ah / 2)
            end = (bx + bw, by + bh / 2)
        arrow(d, start, end, label=label, label_offset=(0, -12))

    link("USERS", "PROPERTIES", "1:N", "right")
    link("PROPERTIES", "PROPERTY_IMAGES", "1:N", "right")
    link("USERS", "FAVOURITES", "1:N", "down")
    link("PROPERTIES", "FAVOURITES", "", "down")
    link("PROPERTIES", "PROPERTY_AMENITIES", "1:N", "down")
    link("AMENITIES", "PROPERTY_AMENITIES", "1:N", "left")
    link("PROPERTIES", "RENTAL_ENQUIRIES", "1:N", "right")
    link("USERS", "RENTAL_ENQUIRIES", "1:N", "down")
    link("USERS", "TENANT_PREFERENCES", "1:1", "right")
    link("USERS", "COMMUNITY_POSTS", "1:N", "down")
    link("COMMUNITY_POSTS", "COMMENTS", "1:N", "right")
    link("USERS", "COMMENTS", "1:N", "down")
    link("USERS", "NOTIFICATIONS", "1:N", "down")
    link("USERS", "REPORTS", "1:N", "right")
    link("USERS", "AUDIT_LOGS", "1:N", "down")
    save(image, "05-erd.png")


# 6. Sequence ---------------------------------------------------------------
def sequence():
    image, d = new_canvas("Sequence diagram", "Tenant submits an enquiry")
    lanes = [
        ("Tenant", 190),
        ("React UI", 550),
        ("Nest API", 910),
        ("PostgreSQL", 1260),
        ("Owner", 1590),
    ]
    for name, x in lanes:
        d.rounded_rectangle((x - 105, 130, x + 105, 185), radius=10, fill=TEAL_LIGHT, outline=TEAL, width=3)
        d.text((x, 157), name, font=font(20, True), fill=TEAL, anchor="mm")
        d.line((x, 185, x, 1010), fill=LINE, width=2)
        d.text((x, 1025), "lifeline", font=font(15), fill=MUTED, anchor="ma")

    messages = [
        (190, 550, 240, "1. Fill enquiry form"),
        (550, 910, 310, "2. POST /api/enquiries { propertyId, message }"),
        (910, 910, 380, "3. JwtAuthGuard + RolesGuard('tenant')"),
        (910, 1260, 450, "4. Load property and owner"),
        (910, 1260, 520, "5. Reject second pending enquiry (409)"),
        (910, 1260, 590, "6. INSERT rental_enquiries"),
        (910, 1260, 660, "7. INSERT notification for owner"),
        (910, 550, 735, "8. 201 created enquiry"),
        (550, 190, 805, "9. Show success and status badge"),
        (1260, 1590, 880, "10. Owner sees received enquiry"),
        (1590, 910, 945, "11. PATCH /enquiries/:id/status"),
    ]
    for x1, x2, y, label in messages:
        if x1 == x2:
            d.rounded_rectangle((x1 - 230, y - 17, x1 + 230, y + 17), radius=6, fill=AMBER_LIGHT, outline=AMBER, width=2)
            d.text((x1, y), label, font=font(16, True), fill=INK, anchor="mm")
        else:
            arrow(d, (x1, y), (x2, y), label=None)
            d.text(((x1 + x2) / 2, y - 15), label, font=font(16), fill=MUTED, anchor="ma")
    save(image, "06-sequence-enquiry.png")


# 7. Activity ---------------------------------------------------------------
def activity():
    image, d = new_canvas("Activity diagram", "Owner publishes a property listing")
    steps = [
        (120, 280, "Open owner dashboard"),
        (120, 390, "Complete listing form"),
        (120, 500, "Client-side validation"),
        (500, 500, "POST /properties"),
        (500, 610, "Role + DTO validation"),
        (500, 720, "Save property + amenities\n(transaction)"),
        (900, 720, "Listing created"),
    ]
    for x, y, label in steps:
        box(d, x, y, 300, 78, label, fill=TEAL_LIGHT, title_size=19)
    diamond(d, 650, 405, 240, 130, "Valid?")
    arrow(d, (270, 358), (270, 390))
    arrow(d, (270, 468), (270, 500))
    arrow(d, (270, 540), (650 - 120, 405), label="yes")
    arrow(d, (650, 470), (650, 610), label="no → show field errors", label_offset=(0, 8))
    arrow(d, (650, 340), (270, 290), dashed=True)
    arrow(d, (650, 405), (650, 460), label="")
    arrow(d, (650, 460), (650, 470))
    arrow(d, (650, 575), (650, 610), label="")
    arrow(d, (650, 680), (900, 680), label="ok")
    d.text((910, 820), "Then optional image upload: POST /properties/:id/images\nwith MIME, extension, size and magic-byte checks.", font=font(18), fill=MUTED)
    save(image, "07-activity-listing.png")


# 8. State ------------------------------------------------------------------
def state():
    image, d = new_canvas("State diagram", "Enquiry lifecycle")
    states = [
        ("pending", 300, 300, 300, 110, AMBER_LIGHT, AMBER),
        ("accepted", 900, 220, 300, 110, TEAL_LIGHT, TEAL),
        ("rejected", 900, 420, 300, 110, ROSE_LIGHT, ROSE),
        ("closed", 1450, 320, 280, 110, "#eef1f3", LINE),
    ]
    for label, x, y, w, h, fill, outline in states:
        d.rounded_rectangle((x, y, x + w, y + h), radius=46, fill=fill, outline=outline, width=4)
        d.text((x + w / 2, y + h / 2), label, font=font(26, True), fill=outline, anchor="mm")
    arrow(d, (600, 340), (900, 280), label="owner accepts", label_offset=(0, -16))
    arrow(d, (600, 380), (900, 460), label="owner rejects", label_offset=(0, 24))
    arrow(d, (1200, 275), (1500, 345), label="tenant closes", label_offset=(0, -16))
    arrow(d, (1200, 465), (1500, 405), label="tenant closes", label_offset=(0, 20))
    d.text((300, 500), "Create: tenant, pending only\nSecond pending enquiry → 409", font=font(19), fill=MUTED)
    d.text((900, 550), "Owner-only transition: PATCH /api/enquiries/:id/status\nAccepted / rejected / closed are terminal in the UI", font=font(19), fill=MUTED)
    save(image, "08-state-enquiry.png")


# 9. Deployment -------------------------------------------------------------
def deployment():
    image, d = new_canvas("Deployment diagram", "Local and Docker-compatible topology")
    box(d, 80, 180, 400, 180, "User browser", ["Edge / Chrome / Firefox", "React SPA at :5173 (dev)", "or :3000 static build"], fill=TEAL_LIGHT)
    box(d, 620, 160, 420, 150, "Frontend host", ["Vite dev server :5173", "vite preview / Nest static", "npm run build → dist/"], fill="#ffffff")
    box(d, 620, 400, 420, 180, "NestJS API :3000", ["/api routes", "JWT + RBAC", "serves /uploads"], fill=AMBER_LIGHT, outline=AMBER, title_color="#95610f")
    box(d, 1200, 170, 440, 160, "PostgreSQL 13+", ["smart_rental database", "13 tables + indexes", "port 5432"], fill=BLUE_LIGHT, outline=BLUE, title_color=BLUE)
    box(d, 1200, 430, 440, 150, "Upload volume", ["backend/uploads", "max 2 MB per image", "JPEG / PNG / WEBP"], fill="#ffffff", outline=BLUE, title_color=BLUE)
    box(d, 620, 700, 420, 130, "Docker Compose (optional)", ["postgres service", "healthcheck, named volume"], fill="#f3f6f6", outline=LINE, title_color=BLUE)
    box(d, 1200, 700, 440, 130, "CI", ["GitHub Actions", "npm ci, build, test"], fill="#f3f6f6", outline=LINE, title_color=BLUE)
    arrow(d, (480, 270), (620, 235), label="HTTP")
    arrow(d, (830, 310), (830, 400), label="fetch /api")
    arrow(d, (1040, 450), (1200, 260), label="SQL / TypeORM")
    arrow(d, (1040, 490), (1200, 500), label="file I/O")
    arrow(d, (830, 700), (830, 580), label="optional", dashed=True)
    arrow(d, (1040, 765), (1200, 765), label="deploy", dashed=True)
    save(image, "09-deployment.png")


# 10. Recommendation --------------------------------------------------------
def recommendation():
    image, d = new_canvas("Recommendation algorithm", "Weighted content-based scoring (0–100)")
    box(d, 60, 150, 430, 160, "1. Tenant preferences", ["min/max budget, city, type", "bedrooms, amenity IDs", "stored in tenant_preferences"], fill=TEAL_LIGHT)
    box(d, 60, 390, 430, 160, "2. Candidate listings", ["status = available", "owner, images, amenities", "loaded with TypeORM"], fill=TEAL_LIGHT)
    box(d, 580, 130, 360, 90, "Budget — 30", ["within max = 30; over = linear decay"], fill=AMBER_LIGHT, outline=AMBER, title_size=20, body_size=17)
    box(d, 580, 240, 360, 90, "City — 20", ["case-insensitive exact match"], fill=AMBER_LIGHT, outline=AMBER, title_size=20, body_size=17)
    box(d, 580, 350, 360, 90, "Type — 15", ["exact enum match"], fill=AMBER_LIGHT, outline=AMBER, title_size=20, body_size=17)
    box(d, 580, 460, 360, 90, "Bedrooms — 15", ["exact = 15; one away = 8"], fill=AMBER_LIGHT, outline=AMBER, title_size=20, body_size=17)
    box(d, 580, 570, 360, 90, "Amenities — 20", ["matched / preferred × 20"], fill=AMBER_LIGHT, outline=AMBER, title_size=20, body_size=17)
    box(d, 1070, 300, 330, 170, "3. Total score", ["sum of five components", "clamp 0–100", "collect human-readable reasons"], fill="#ffffff")
    box(d, 1070, 550, 330, 150, "4. Rank", ["sort desc by score", "tie-break: newest / id"], fill="#ffffff")
    box(d, 1480, 420, 280, 160, "5. UI", ["score badge", "reasons list", "link to property"], fill=TEAL_LIGHT)
    arrow(d, (490, 230), (580, 175))
    arrow(d, (490, 470), (580, 400), label="per property")
    arrow(d, (940, 175), (1070, 350))
    arrow(d, (940, 285), (1070, 360))
    arrow(d, (940, 395), (1070, 370))
    arrow(d, (940, 505), (1070, 380))
    arrow(d, (940, 615), (1070, 410))
    arrow(d, (1235, 470), (1235, 550))
    arrow(d, (1400, 625), (1480, 560))
    save(image, "10-recommendation-flow.png")


def path_arrow(draw, points, color=LINE, width=3, label=None, label_at=None):
    for start, end in zip(points, points[1:]):
        draw.line((start[0], start[1], end[0], end[1]), fill=color, width=width)
    if len(points) >= 2:
        arrow(draw, points[-2], points[-1], color=color, width=width)
    if label and label_at:
        draw.text(label_at, label, font=font(18), fill=MUTED, anchor="ma")


def erd_clean():
    image, d = new_canvas("Entity-relationship diagram", "13 tables")
    tables = {
        "USERS": (60, 130, ["id PK", "name, email UK", "password_hash", "role, is_active"]),
        "PROPERTIES": (500, 130, ["id PK", "owner_id FK", "title, rent, city", "type, bedrooms, status"]),
        "PROPERTY_IMAGES": (1010, 130, ["id PK", "property_id FK", "path"]),
        "AMENITIES": (1430, 130, ["id PK", "name UK"]),
        "FAVOURITES": (60, 360, ["id PK", "tenant_id FK", "property_id FK"]),
        "PROPERTY_AMENITIES": (500, 360, ["property_id PK/FK", "amenity_id PK/FK"]),
        "RENTAL_ENQUIRIES": (1010, 360, ["id PK", "tenant_id FK", "property_id FK", "status, message"]),
        "TENANT_PREFERENCES": (1430, 360, ["id PK", "tenant_id FK UK", "budget, city, type", "amenity_ids"]),
        "COMMUNITY_POSTS": (60, 620, ["id PK", "author_id FK", "title, content"]),
        "COMMENTS": (500, 620, ["id PK", "post_id FK", "author_id FK", "content"]),
        "NOTIFICATIONS": (1010, 620, ["id PK", "user_id FK", "type, message", "is_read"]),
        "REPORTS": (1430, 620, ["id PK", "reporter_id FK", "target_type/id", "status, reason"]),
        "AUDIT_LOGS": (720, 860, ["id PK", "admin_id FK", "action", "target_type/id"]),
    }
    for name, (x, y, fields) in tables.items():
        w = 360
        h = 42 + len(fields) * 27
        d.rounded_rectangle((x, y, x + w, y + h), radius=10, fill="#ffffff", outline=TEAL, width=3)
        d.rectangle((x, y, x + w, y + 36), fill=TEAL)
        d.text((x + 14, y + 8), name, font=font(17, True), fill="#ffffff")
        for i, field_name in enumerate(fields):
            d.text((x + 14, y + 44 + i * 27), field_name, font=font(16), fill=INK)

    path_arrow(d, [(420, 190), (500, 190)], label="1:N")
    path_arrow(d, [(860, 190), (1010, 190)], label="1:N")
    path_arrow(d, [(240, 250), (240, 360)], label="1:N", label_at=(270, 305))
    path_arrow(d, [(500, 235), (455, 235), (455, 310), (390, 310), (390, 360)], label="1:N", label_at=(425, 290))
    path_arrow(d, [(680, 250), (680, 360)], label="1:N", label_at=(710, 300))
    path_arrow(d, [(1610, 250), (1610, 310), (840, 310), (840, 360)], label="1:N", label_at=(1180, 300))
    path_arrow(d, [(800, 250), (800, 330), (1180, 330), (1180, 360)], label="1:N", label_at=(980, 320))
    path_arrow(d, [(60, 210), (30, 210), (30, 670), (60, 670)], label="1:N", label_at=(42, 555))
    path_arrow(d, [(420, 670), (500, 670)], label="1:N", label_at=(455, 640))
    path_arrow(d, [(30, 590), (1180, 590), (1180, 620)], label="1:N", label_at=(940, 580))

    d.text(
        (60, 1035),
        "N:1 links from author_id, reporter_id, admin_id and tenant_id to USERS are represented by their FK columns "
        "to keep the diagram readable.",
        font=font(17),
        fill=MUTED,
    )
    save(image, "05-erd.png")


if __name__ == "__main__":
    architecture()
    use_cases()
    dfd0()
    dfd1()
    erd_clean()
    sequence()
    activity()
    state()
    deployment()
    recommendation()
    print("All diagrams generated.")
