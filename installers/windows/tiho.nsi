Unicode true
!include "MUI2.nsh"
!include "WinVer.nsh"
!include "LogicLib.nsh"

!define APPNAME "Тихо"
!define APPVERSION "1.1.0"

Name "${APPNAME}"
OutFile "Tiho-Setup-1.1.0.exe"
InstallDir "$LOCALAPPDATA\Programs\Tiho"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "Тихо — компаньон"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"

VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "Тихо — компаньон"
VIAddVersionKey "FileVersion" "${APPVERSION}"
VIAddVersionKey "ProductVersion" "${APPVERSION}"
VIAddVersionKey "LegalCopyright" "MIT"

Section "Тихо" SecMain
  SetOutPath "$INSTDIR"
  File "Tiho.exe"
  File "tiho.html"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateDirectory "$SMPROGRAMS\Тихо"
  CreateShortCut "$SMPROGRAMS\Тихо\Тихо.lnk" "$INSTDIR\Tiho.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\Тихо\Удалить.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\Тихо.lnk" "$INSTDIR\Tiho.exe" "" "$INSTDIR\icon.ico" 0

  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "DisplayVersion" "${APPVERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "Publisher" "Тихо"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "UninstallString" "$INSTDIR\Uninstall.exe"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Тихо.lnk"
  Delete "$SMPROGRAMS\Тихо\Тихо.lnk"
  Delete "$SMPROGRAMS\Тихо\Удалить.lnk"
  RMDir "$SMPROGRAMS\Тихо"

  Delete "$INSTDIR\Tiho.exe"
  Delete "$INSTDIR\tiho.html"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"

  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tiho"
  DeleteRegKey HKCU "Software\Tiho"
SectionEnd
