const { execSync } = require('child_process');
try {
    const out = execSync('cmd /c "D:\\WorkSpace\\Unlisted\\node_modules\\.bin\\tsc.cmd" --noEmit', {
        cwd: 'D:\\WorkSpace\\Unlisted\\apps\\web-platform',
        encoding: 'utf8'
    });
    console.log('✅ NO TS ERRORS\n', out);
} catch (e) {
    const out = (e.stdout || e.stderr || '').toString();
    const lines = out.split('\n').filter(l => l.includes('AdminCompanyForm'));
    console.log('AdminCompanyForm specific:\n', lines.slice(0, 15).join('\n') || '(none)');
    if (!lines.length) console.log('\nFirst 30 error lines:\n', out.split('\n').slice(0, 30).join('\n'));
}
