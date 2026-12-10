#!/usr/bin/env python3
"""Validate synced iOS scaffold on Linux; does not compile or run a native app."""
import hashlib
import json
import plistlib
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1] / 'apps/operator'
ios = root / 'ios/App'
app = ios / 'App'
deps = json.loads((root / 'package.json').read_text())
for name, group in [('core', 'dependencies'), ('ios', 'dependencies'), ('cli', 'devDependencies')]:
    package = f'@capacitor/{name}'
    installed = json.loads((root / 'node_modules' / package / 'package.json').read_text())
    assert installed['version'] == deps[group][package] == '9.1.1', package
config = json.loads((app / 'capacitor.config.json').read_text())
assert config['appId'] == 'com.tellboss.operator.dev'
assert config['appName'] == 'TellBoss Operator'
assert config['webDir'] == 'dist-ios'
assert not config.get('server', {}).get('url'), 'Remote live reload is not a packaged app'
assert not config.get('server', {}).get('cleartext'), 'Cleartext must not be enabled'
assert config['plugins']['CapacitorHttp']['disabled'] is True
assert config['plugins']['CapacitorCookies']['disabled'] is True
with (app / 'Info.plist').open('rb') as f:
    info = plistlib.load(f)
assert info['CFBundleDisplayName'] == config['appName']
assert not info.get('NSAppTransportSecurity', {}).get('NSAllowsArbitraryLoads')
project = (ios / 'App.xcodeproj/project.pbxproj').read_text()
assert f'PRODUCT_BUNDLE_IDENTIFIER = {config["appId"]};' in project
assert 'IPHONEOS_DEPLOYMENT_TARGET = 16.0;' in project
scheme = ET.parse(ios / 'App.xcodeproj/xcshareddata/xcschemes/TellBossOperatorDev.xcscheme')
for reference in scheme.findall('.//BuildableReference'):
    assert reference.attrib['BlueprintIdentifier'] in project
    assert reference.attrib['BuildableName'] == 'App.app'
assert scheme.find('LaunchAction').attrib['buildConfiguration'] == 'Debug'
link = ios / 'CapApp-SPM/symlinks/capacitor-ios'
assert link.resolve() == (root / 'node_modules/@capacitor/ios').resolve()
assert (link / 'Package.swift').is_file()
assert 'symlinks/capacitor-ios' in (ios / 'CapApp-SPM/Package.swift').read_text()
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
files = [p for p in (root / 'dist-ios').rglob('*') if p.is_file()]
assert files and any(p.suffix == '.js' for p in files)
for file in files:
    copy = app / 'public' / file.relative_to(root / 'dist-ios')
    assert copy.is_file() and digest(copy) == digest(file), str(file.relative_to(root))
from PIL import Image
for image in (app/'Assets.xcassets').rglob('*.png'):
    with Image.open(image) as im:
        assert im.mode == 'RGB'
        assert im.size == ((1024, 1024) if 'AppIcon' in image.name else (2732, 2732))
        assert im.getpixel((0, 0)) == (26, 35, 50)
        assert im.getpixel((im.width//2, im.height//2)) == (61, 214, 198)
assert 'MARKETING_VERSION = 0.1.0;' in project
assert '#if !DEBUG' in (app/'App.swift').read_text()
assert 'fonts.googleapis.com' not in (app/'public/index.html').read_text()
assert 'fonts.gstatic.com' not in (app/'public/index.html').read_text()
print(f'operator_ios_package_ok: 3 exact versions, scheme, plist, SPM link, {len(files)} byte-identical web assets; native build not tested')
