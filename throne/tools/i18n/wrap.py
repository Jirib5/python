#!/usr/bin/env python3
"""THRONE i18n: wrap display strings in T(...) / T`...` and emit a catalog.

usage: wrap.py <js_dir> <catalog.json> [--apply]
Without --apply only the catalog is written (dry run).
"""
import os, re, sys, json, ast

DIR, CAT = sys.argv[1], sys.argv[2]
APPLY = "--apply" in sys.argv
SKIP_FILES = {"i18n.js", "en.js"}

TR = "çğışöüâîûÇĞİŞÖÜÂÎÛ"
WORD = re.compile(r"[A-Za-z" + TR + r"]{2,}")

def fnv(s, seed):
    h = seed
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h

def key_id(s):
    a, b = fnv(s, 0x811C9DC5), fnv(s, 0x01234567)
    return format(a, "08x") + format(b & 0xFFFF, "04x")

def natural(text):
    """Is this human-facing text? Strip tags, ${} and entities first."""
    t = re.sub(r"<[^>]*>", " ", text)
    t = re.sub(r"\$\{[^}]*\}", " ", t)
    t = re.sub(r"&\w+;", " ", t)
    t = t.strip()
    if not t: return False
    if re.fullmatch(r"[a-z0-9_\-./#:]+", t): return False          # ids, paths, selectors
    if re.fullmatch(r"[\w\-]+(\s[\w\-]+)*", t) and t == t.lower() and not re.search("[" + TR + "]", t) and " " not in t: return False
    if re.search(r"rgba?\(|^#[0-9a-fA-F]{3,8}$|\d+px|^[a-z-]+:\s", t): return False
    if t.startswith(("./", "http", "data:")): return False
    if re.fullmatch(r"[A-Za-z]+\([^)]*\)", t): return False
    words = WORD.findall(t)
    if not words: return False
    if " " in t or re.search("[" + TR + "]", t): return True
    # single capitalised word: Pazartesi, Bahçe, Odan…
    return bool(re.fullmatch(r"[A-Z][a-z" + TR + r"']+[.!?:…]*", t))

# tokens before a string that mean "this is code, not display text"
CODE_BEFORE = re.compile(r"(case|===|!==|==|!=|import|from|in|instanceof|typeof|\.(?:startsWith|endsWith|indexOf|lastIndexOf|includes|split|replace|replaceAll|match|test|getItem|setItem|removeItem|querySelector|querySelectorAll|getElementById|addEventListener|removeEventListener|setAttribute|getAttribute|closest|createElement|matches|localeCompare|padStart|padEnd)\s*\(|RegExp\s*\(|require\s*\()\s*$")

def prev_sig(src, i):
    j = i - 1
    while j >= 0 and src[j] in " \t\r\n": j -= 1
    return j

REGEX_PRE = set("(,=:[!&|?{};+-*%<>~^")
REGEX_KW = ("return", "typeof", "case", "do", "else", "in", "of", "void", "yield", "await")

def scan(src):
    """yield (kind, start, end, content) for strings; kinds: q (quote), t (template)"""
    i, n = 0, len(src)
    out = []
    def regex_allowed(i):
        j = prev_sig(src, i)
        if j < 0: return True
        c = src[j]
        if c in REGEX_PRE: return True
        m = re.search(r"([A-Za-z_$][\w$]*)$", src[:j + 1])
        if m and m.group(1) in REGEX_KW: return True
        return False
    def read_template(i):
        # i at backtick; returns end index (after closing backtick) and list of nested strings
        j = i + 1
        nested = []
        while j < n:
            c = src[j]
            if c == "\\": j += 2; continue
            if c == "`": return j + 1, nested
            if c == "$" and src[j + 1:j + 2] == "{":
                j, sub = read_code(j + 2, "}")
                nested.extend(sub)
                continue
            j += 1
        raise ValueError("unterminated template at %d" % i)
    def read_code(j, close):
        depth = 0
        found = []
        while j < n:
            c = src[j]
            if c in "\"'":
                k = j + 1
                while src[k] != c:
                    k += 2 if src[k] == "\\" else 1
                found.append(("q", j, k + 1))
                j = k + 1; continue
            if c == "`":
                k, sub = read_template(j)
                found.append(("t", j, k)); found.extend(sub)
                j = k; continue
            if c == "/" and src[j + 1:j + 2] == "/":
                j = src.index("\n", j); continue
            if c == "/" and src[j + 1:j + 2] == "*":
                j = src.index("*/", j) + 2; continue
            if c == "/" and regex_allowed(j):
                k = j + 1; cls = False
                while k < n:
                    if src[k] == "\\": k += 2; continue
                    if src[k] == "[": cls = True
                    elif src[k] == "]": cls = False
                    elif src[k] == "/" and not cls: break
                    elif src[k] == "\n": break
                    k += 1
                j = k + 1; continue
            if c in "({[": depth += 1
            elif c in ")}]":
                if depth == 0 and c == close: return j + 1, found
                depth -= 1
            j += 1
        return j, found
    _, found = read_code(0, None)
    return found

def is_tagged(src, s):
    j = prev_sig(src, s)
    if j >= 0 and re.search(r"(?<![\w$.])(return|case|typeof|in|of|else|do|yield|await|void)$", src[:j + 1]): return False
    return j >= 0 and (src[j].isalnum() or src[j] in "_$)]")

def main():
    catalog = {}
    for f in sorted(os.listdir(DIR)):
        if not f.endswith(".js") or f in SKIP_FILES: continue
        path = os.path.join(DIR, f)
        src = open(path, encoding="utf-8").read()
        # lang.js: the letter table is not UI
        skip_ranges = []
        if f == "lang.js":
            a = src.index("const L = {"); b = src.index("\n};", a)
            skip_ranges.append((a, b))
        items = scan(src)
        edits = []
        for kind, s, e in items:
            if any(a <= s < b for a, b in skip_ranges): continue
            body = src[s + 1:e - 1]
            if not natural(body): continue
            before = src[max(0, s - 60):s]
            if CODE_BEFORE.search(before): continue
            after = src[e:e + 3]
            if re.match(r"\s*:", after) and not re.search(r"\?\s*$", before) and re.search(r"[{,]\s*$", before): continue  # object key
            if kind == "t":
                if is_tagged(src, s): continue
                # key: static parts joined with {} ; nested ${} replaced
                parts, j, depth, cur = [], 0, 0, ""
                k = 0
                while k < len(body):
                    if body[k] == "\\": cur += body[k:k + 2]; k += 2; continue
                    if body[k:k + 2] == "${":
                        parts.append(cur); cur = ""
                        d = 1; k += 2
                        while d:
                            if body[k] == "`":   # nested template: skip it
                                m = k + 1
                                while body[m] != "`":
                                    m += 2 if body[m] == "\\" else 1
                                k = m + 1; continue
                            if body[k] in "\"'":
                                q = body[k]; m = k + 1
                                while body[m] != q:
                                    m += 2 if body[m] == "\\" else 1
                                k = m + 1; continue
                            if body[k] == "{": d += 1
                            elif body[k] == "}": d -= 1
                            k += 1
                        continue
                    cur += body[k]; k += 1
                parts.append(cur)
                key = "{}".join(parts)
                if not natural(key.replace("{}", " ")): continue
                edits.append((s, "_t"))
            else:
                if re.search(r"_t\(\s*$", before): continue
                try:
                    cooked = ast.literal_eval(src[s:e])
                except Exception:
                    continue
                key = cooked
                edits.append((s, "_t(")); edits.append((e, ")"))
            if kind == "t":
                cooked_key = cook_template_key(key)
            else:
                cooked_key = key
            kid = key_id(cooked_key)
            catalog.setdefault(kid, {"tr": cooked_key, "files": []})
            if f not in catalog[kid]["files"]: catalog[kid]["files"].append(f)
        if APPLY and edits:
            for pos, ins in sorted(edits, key=lambda x: -x[0]):
                src = src[:pos] + ins + src[pos:]
            if "import { _t }" not in src and 'from "./i18n.js"' not in src:
                # put the import after the leading comment block
                m = re.search(r"^(?:\s*//[^\n]*\n)*", src)
                src = src[:m.end()] + 'import { _t } from "./i18n.js";\n' + src[m.end():]
            open(path, "w", encoding="utf-8").write(src)
    json.dump(catalog, open(CAT, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("strings:", len(catalog), "chars:", sum(len(v["tr"]) for v in catalog.values()))

def cook_template_key(k):
    # template static text as JS would cook it (escapes like \n, \", \`)
    out, i = "", 0
    while i < len(k):
        c = k[i]
        if c == "\\" and i + 1 < len(k):
            d = k[i + 1]
            out += {"n": "\n", "t": "\t", "\\": "\\", "`": "`", '"': '"', "'": "'", "$": "$"}.get(d, d)
            i += 2; continue
        out += c; i += 1
    return out

main()
