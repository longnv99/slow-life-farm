"""Check both delivered subsets, including precomposed Vietnamese. Requires fontconfig."""
from pathlib import Path
from subprocess import check_output
sample = 'Tiếp tục Thức giấc Chuyển động và trợ năng Lưu và khôi phục Không đủ nguyên liệu Bạn có muốn thả con cá này không? Túi đồ đã đầy.'
for family in ['be-vietnam-pro-*-500','be-vietnam-pro-*-700']:
    present = set()
    for path in Path('assets/fonts').glob(family+'*.woff2'):
        blocks = check_output(['fc-query','--index','0','--format','%{charset}',path],text=True)
        for block in blocks.split():
            span = block.split('-')
            present.update(range(int(span[0],16), int(span[-1],16)+1))
    missing = (set(map(ord,sample)) | set(range(0x1ea0,0x1efa))) - present
    print(family, len(present), 'missing', sorted(missing))
    assert not missing
