Set shell = CreateObject("WScript.Shell")
Set fileSystem = CreateObject("Scripting.FileSystemObject")

appFolder = fileSystem.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = appFolder

shell.Run "cmd /c python server.py", 0, False
WScript.Sleep 1500
shell.Run "http://localhost:3001", 1, False
