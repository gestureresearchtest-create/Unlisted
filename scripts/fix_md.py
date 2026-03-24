with open('d:/WorkSpace/Unlisted/ux_flow_implementation_plan.md', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1
for i, line in enumerate(lines):
    if line.startswith("---"):
        if i + 2 < len(lines) and lines[i+2].startswith("## 6. Comprehensive API & Integration Architecture"):
            start_idx = i

    if line.startswith("### Journey 3: Order Booking"):
        end_idx = i

if start_idx != -1 and end_idx != -1:
    api_block = lines[start_idx:end_idx]
    del lines[start_idx:end_idx]
    lines.extend(['\n'] + api_block)
    
    with open('d:/WorkSpace/Unlisted/ux_flow_implementation_plan.md', 'w', encoding='utf-8') as f:
        f.writelines(lines)
