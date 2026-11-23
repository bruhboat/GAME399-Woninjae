param([Parameter(Mandatory)][string]$TextFile, [Parameter(Mandatory)][string]$Out, [string]$Culture = 'ko-KR')
$ErrorActionPreference = 'Stop'
try {
  Add-Type -AssemblyName System.Speech
  $tts = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $voice = $tts.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -eq $Culture } | Select-Object -First 1
  if (-not $voice) { exit 2 }
  $tts.SelectVoice($voice.VoiceInfo.Name)
  $tts.SetOutputToWaveFile($Out)
  $tts.Speak([IO.File]::ReadAllText($TextFile, [Text.Encoding]::UTF8))
  $tts.Dispose()
} catch { exit 1 }
