const vscode = require('vscode');
const { spawn } = require('child_process');
const path = require('path');

let voiceHelperProcess = null;
let statusBarItem = null;

function activate(context) {
    // Create status bar button
    statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusBarItem.text = "$(mic) Voice";
    statusBarItem.tooltip = "Click to open Voice to Text Helper";
    statusBarItem.command = "voice-helper.start";
    statusBarItem.backgroundColor = undefined;
    statusBarItem.show();

    // Register command
    let disposable = vscode.commands.registerCommand('voice-helper.start', () => {
        launchVoiceHelper();
    });

    context.subscriptions.push(disposable);
    context.subscriptions.push(statusBarItem);
}

function launchVoiceHelper() {
    // Kill existing process if running
    if (voiceHelperProcess) {
        try {
            voiceHelperProcess.kill();
        } catch (e) {
            // Process might already be dead
        }
        voiceHelperProcess = null;
        statusBarItem.text = "$(mic) Voice";
        statusBarItem.backgroundColor = undefined;
        return;
    }

    // Paths - using absolute paths with venv
    const projectPath = '/home/zainkhokhar/pptx-to-pdf';
    const scriptPath = `${projectPath}/voice_to_text_helper.py`;
    const pythonPath = `${projectPath}/venv/bin/python`;

    try {
        voiceHelperProcess = spawn(pythonPath, [scriptPath], {
            detached: false,
            stdio: 'pipe'
        });

        voiceHelperProcess.on('error', (err) => {
            console.log(`Failed to start: ${err.message}`);
            vscode.window.showErrorMessage(`Voice Helper error: ${err.message}`);
        });

        voiceHelperProcess.on('spawn', () => {
            statusBarItem.text = "$(mic-filled) Voice";
            statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
            vscode.window.showInformationMessage('Voice Helper started!');
        });

        voiceHelperProcess.stderr.on('data', (data) => {
            console.log(`Voice Helper stderr: ${data}`);
        });

        voiceHelperProcess.on('close', (code) => {
            voiceHelperProcess = null;
            statusBarItem.text = "$(mic) Voice";
            statusBarItem.backgroundColor = undefined;
            if (code !== 0 && code !== null) {
                vscode.window.showErrorMessage(`Voice Helper exited with code ${code}`);
            }
        });

        statusBarItem.text = "$(mic-filled) Voice";

    } catch (err) {
        console.log(`Error: ${err.message}`);
        vscode.window.showErrorMessage('Could not start Voice Helper. Check the console for details.');
    }
}

function deactivate() {
    if (voiceHelperProcess) {
        try {
            voiceHelperProcess.kill();
        } catch (e) {}
    }
}

module.exports = {
    activate,
    deactivate
};
