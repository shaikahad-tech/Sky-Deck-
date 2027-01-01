#!/bin/bash
set -eu
cd "$(dirname "$0")"
sdk="$(command -v dotnet || true)"
if [ -z "$sdk" ]; then sdk="/Users/Shared/Epic Games/UE_5.9/Engine/Binaries/ThirdParty/DotNet/10.0/mac-arm64/dotnet"; fi
if [ ! -f "$sdk" ]; then echo "Needs existing .NET 10 SDK. No install attempted."; exit 1; fi
if [ ! -x "$sdk" ]; then
  base="$(dirname "$sdk")"
  here="$PWD/.local/host"
  mkdir -p "$here"
  for d in host packs sdk sdk-manifests shared templates; do
    if [ ! -e "$here/$d" ]; then ln -s "$base/$d" "$here/$d"; fi
  done
  if [ ! -x "$here/dotnet" ]; then
    cp "$sdk" "$here/dotnet"
    chmod u+x "$here/dotnet"
  fi
  sdk="$here/dotnet"
  export SKY_HOST="$sdk" SKY_CSC="$base/sdk/10.0.203/Roslyn/bincore/csc.dll"
  echo '#!/bin/bash
exec "$SKY_HOST" "$SKY_CSC" "$@"' > "$here/compile"
  chmod u+x "$here/compile"
  export CscToolPath="$here" CscToolExe=compile
fi
export DOTNET_CLI_HOME="$PWD/.local" DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_GENERATE_ASPNET_CERTIFICATE=false DOTNET_NOLOGO=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1
"$sdk" build SkyDeck.csproj -o "$PWD/bin/game" -p:NuGetAudit=false -p:UseSharedCompilation=false --nologo
exec "$sdk" bin/game/SkyDeck.dll "$@"
