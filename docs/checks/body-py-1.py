# check_exports.py —— 只用标准库复核尺寸 / 页码 / 长图范围 / 剪影嘉宾
import json, re, struct, pathlib
EXP = {"square": (1080, 1080), "portrait": (1242, 1656)}   # 需求画布，写死为字面量
m = json.loads(pathlib.Path("manifest.json").read_text("utf-8"))
def size(p):
    b = pathlib.Path(p).read_bytes()
    assert b[:8] == b"\x89PNG\r\n\x1a\n", p
    return struct.unpack(">II", b[16:24])
for fmt, exp in EXP.items():
    for p in m["carousels"][fmt]["pages"]:
        assert size(p["png"]) == exp, (p["png"], size(p["png"]))
        assert size(p["png"]) == tuple(m["sizes"][fmt]), p["png"]
for p in m["carousels"]["portrait"]["pages"]:
    assert 'width="1242" height="1656"' in pathlib.Path(p["svg"]).read_text("utf-8"), p["svg"]
for p in m["carousels"]["square"]["pages"]:
    svg = pathlib.Path(p["svg"]).read_text("utf-8")
    assert 'data-role="page-number"' in svg and re.search(r">\d\d / 05<", svg), p["svg"]
for l in m["longs"]:
    w, h = size(l["png"])
    assert w == 1080 and 3000 <= h <= 5000, l["png"]
    svg = pathlib.Path(l["svg"]).read_text("utf-8")
    assert "<image" not in svg and "base64," not in svg
    names = re.findall(r'data-role="guest-name"[^>]*>(?:<tspan[^>]*>)?([^<]+)', svg)
    assert names and all(re.fullmatch(r"嘉宾 [A-Z]（虚构）", n) for n in names), names
print("OK：尺寸 / 页码 / 长图范围 / 剪影嘉宾 全部通过")
