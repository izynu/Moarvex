!include "LogicLib.nsh"

Var moaFinalDirectory
Var moaNewDirectory
Var moaOldDirectory
Var moaOldMoved
Var moaNewMoved
Var moaDirectoryError
Var moaDirectorySource
Var moaDirectoryDestination
Var moaRestoreError
Var moaDirectoryLogDirectory
Var moaRecoveryStopped

; MoveFileEx preserves the destination and exposes the Windows error before rollback changes it.
; Open files inside a directory can make its rename return access denied (5).
!macro moaDirectoryOperation SOURCE DESTINATION RESULT PHASE
  Push $0
  Push $1
  Push $2
  StrCpy $0 0
  ${Do}
    ${If} "${DESTINATION}" == ""
      System::Call 'kernel32::RemoveDirectoryW(w "${SOURCE}") i.r1 ?e'
    ${Else}
      System::Call 'kernel32::MoveFileExW(w "${SOURCE}", w "${DESTINATION}", i 0) i.r1 ?e'
    ${EndIf}
    Pop ${RESULT}
    ${If} "${DESTINATION}" == ""
      ${If} ${RESULT} == 2
      ${OrIf} ${RESULT} == 3
        StrCpy $1 1
      ${EndIf}
    ${EndIf}
    ${If} $1 != 0
      StrCpy ${RESULT} 0
      ${ExitDo}
    ${EndIf}
    ClearErrors
    FileOpen $2 "$PLUGINSDIR\directory-operations.log" a
    ${IfNot} ${Errors}
      FileSeek $2 0 END
      FileWrite $2 "${PHASE}: Windows error: ${RESULT}$\r$\n"
      FileClose $2
    ${EndIf}
    ${If} ${RESULT} != 5
    ${AndIf} ${RESULT} != 32
    ${AndIf} ${RESULT} != 33
      ${ExitDo}
    ${EndIf}
    IntOp $0 $0 + 1
    ${If} $0 >= 10
      ${ExitDo}
    ${EndIf}
    IntOp $1 $0 * 250
    Sleep $1
  ${Loop}
  Pop $2
  Pop $1
  Pop $0
!macroend

!macro moaReportDirectoryFailure
  ${If} $moaRestoreError != 0
    StrCpy $moaRecoveryStopped "1"
  ${EndIf}
  !ifmacrodef customInstallerDirectoryFailed
    !insertmacro customInstallerDirectoryFailed
  !else
    DetailPrint "Directory operation failed ($moaDirectoryError): $moaDirectorySource -> $moaDirectoryDestination; restore error: $moaRestoreError"
  !endif
!macroend

!macro moaExtractPayload FILE
  !ifmacrodef customInstallerExtract
    !insertmacro customInstallerExtract "${FILE}"
  !else
    nsExec::ExecToStack '"$PLUGINSDIR\moa-7za.exe" x -y -bd -bb0 "-o$INSTDIR" "${FILE}"'
    Pop $R0
    Pop $R1
  !endif
  ${If} $R0 != 0
    DetailPrint $R1
    Call moaRollbackDirectories
    !ifmacrodef customInstallerExtractFailed
      !insertmacro customInstallerExtractFailed "${FILE}"
    !else
      MessageBox MB_OK|MB_ICONEXCLAMATION "$(decompressionFailed)" /SD IDOK
    !endif
    SetErrorLevel 2
    Quit
  ${EndIf}
!macroend

!macro moaStageApplication
  !ifdef MOARVEX_INSTALLER_LOG_DIR
    ; electron-builder defines the cache name after including our function bodies, before this section expands.
    StrCpy $moaDirectoryLogDirectory "${MOARVEX_INSTALLER_LOG_DIR}"
  !endif
  StrCpy $moaFinalDirectory $INSTDIR
  System::Call 'ole32::CoCreateGuid(g .r0) i .r1'
  ${If} $1 != 0
    SetErrorLevel 2
    Quit
  ${EndIf}
  StrCpy $moaNewDirectory "$INSTDIR.new-$0"
  StrCpy $moaOldDirectory "$INSTDIR.old-$0"
  StrCpy $moaOldMoved ""
  StrCpy $moaNewMoved ""
  StrCpy $moaDirectoryError 0
  StrCpy $moaRestoreError 0
  StrCpy $moaRecoveryStopped ""
  ClearErrors
  CreateDirectory $moaNewDirectory
  ${If} ${Errors}
    SetErrorLevel 2
    Quit
  ${EndIf}
  File /oname=$PLUGINSDIR\moa-7za.exe "${MOARVEX_SEVENZIP_PATH}"
  StrCpy $INSTDIR $moaNewDirectory
  SetOutPath $INSTDIR
  !insertmacro installApplicationFiles
  !ifdef MOARVEX_SEVENZIP_LICENSE_DIR
    File /oname=7zip-installer-LICENSE.txt "${MOARVEX_SEVENZIP_LICENSE_DIR}\LICENSE.txt"
    File /oname=7zip-installer-COPYING.txt "${MOARVEX_SEVENZIP_LICENSE_DIR}\COPYING"
  !endif
  !ifdef UNINSTALLER_ICON
    File /oname=uninstallerIcon.ico "${UNINSTALLER_ICON}"
  !endif
  StrCpy $INSTDIR $moaFinalDirectory
  SetOutPath $PLUGINSDIR
!macroend

Function .onGUIEnd
  Call moaCleanupDirectories
FunctionEnd

Function moaCleanupDirectories
  ${If} $moaRecoveryStopped == "1"
    Return
  ${EndIf}
  ${If} $moaFinalDirectory != ""
    Call moaRollbackDirectories
  ${EndIf}
FunctionEnd

; Only directories created or renamed by this installer are removed during rollback.
Function moaRollbackDirectories
  SetOutPath $PLUGINSDIR
  ${If} $moaNewMoved == "1"
    RMDir /r "\\?\$moaFinalDirectory"
    StrCpy $moaNewMoved ""
  ${EndIf}
  ${If} $moaOldMoved == "1"
    !insertmacro moaDirectoryOperation "$moaOldDirectory" "$moaFinalDirectory" $moaRestoreError "restore"
    ${If} $moaRestoreError != 0
      ; Leave the complete backup in place if another process prevents restoration.
      DetailPrint $moaOldDirectory
      RMDir /r "\\?\$moaNewDirectory"
      Return
    ${EndIf}
    StrCpy $moaOldMoved ""
  ${EndIf}
  ${If} $moaNewDirectory != ""
    RMDir /r "\\?\$moaNewDirectory"
  ${EndIf}
  StrCpy $INSTDIR $moaFinalDirectory
FunctionEnd

Function moaPromoteDirectories
  !ifmacrodef InstallerPublishStage
    !insertmacro InstallerPublishStage 2
  !endif
  ; SetOutPath opens a directory handle; release it before either rename.
  SetOutPath $PLUGINSDIR
  ClearErrors
  ${If} ${FileExists} "$moaFinalDirectory\*.*"
    StrCpy $moaDirectorySource $moaFinalDirectory
    StrCpy $moaDirectoryDestination $moaOldDirectory
    !insertmacro moaDirectoryOperation "$moaDirectorySource" "$moaDirectoryDestination" $moaDirectoryError "backup"
    ${If} $moaDirectoryError != 0
      Call moaRollbackDirectories
      !insertmacro moaReportDirectoryFailure
      SetErrors
      Return
    ${EndIf}
    StrCpy $moaOldMoved "1"
  ${Else}
    ; NSIS can create the destination before the install section starts.
    StrCpy $moaDirectorySource $moaFinalDirectory
    StrCpy $moaDirectoryDestination ""
    !insertmacro moaDirectoryOperation "$moaDirectorySource" "" $moaDirectoryError "remove-empty"
    ${If} $moaDirectoryError != 0
      Call moaRollbackDirectories
      !insertmacro moaReportDirectoryFailure
      SetErrors
      Return
    ${EndIf}
  ${EndIf}
  ClearErrors
  StrCpy $moaDirectorySource $moaNewDirectory
  StrCpy $moaDirectoryDestination $moaFinalDirectory
  !insertmacro moaDirectoryOperation "$moaDirectorySource" "$moaDirectoryDestination" $moaDirectoryError "promote"
  ${If} $moaDirectoryError != 0
    Call moaRollbackDirectories
    !insertmacro moaReportDirectoryFailure
    SetErrors
    Return
  ${EndIf}
  StrCpy $moaNewMoved "1"
  SetOutPath $moaFinalDirectory
  !ifmacrodef InstallerPublishStage
    !insertmacro InstallerPublishStage 3
  !endif
  ClearErrors
FunctionEnd

!macro moaFinishDirectories
  StrCpy $moaNewMoved ""
  ${If} $moaOldMoved == "1"
    RMDir /r "\\?\$moaOldDirectory"
    StrCpy $moaOldMoved ""
  ${EndIf}
!macroend
