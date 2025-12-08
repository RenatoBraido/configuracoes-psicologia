package br.com.seuprojeto;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Part;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.PrintWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.UUID;

// A anotação @WebServlet define a URL para esta servlet. É o novo endereço que o JavaScript vai chamar.
@WebServlet(name = "SalvarConfiguracoesServlet", value = "/salvar-configuracoes")
// A anotação @MultipartConfig é ESSENCIAL para habilitar o upload de arquivos.
@MultipartConfig
public class SalvarConfiguracoesServlet extends HttpServlet {

    private static final String UPLOAD_DIR = "uploads";

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        // --- 1. CONFIGURA A RESPOSTA PARA SER JSON ---
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();
        String jsonResponse;

        // --- 2. OBTÉM O CAMINHO REAL DA PASTA DE UPLOADS NO SERVIDOR ---
        String applicationPath = request.getServletContext().getRealPath("");
        String uploadFilePath = applicationPath + File.separator + UPLOAD_DIR;
        File uploadDir = new File(uploadFilePath);
        if (!uploadDir.exists()) {
            uploadDir.mkdirs(); // Cria a pasta 'uploads' se ela não existir
        }

        // --- 3. PROCESSA O UPLOAD DA IMAGEM ---
        String logoInfo = "Nenhuma nova logo enviada.";
        try {
            Part filePart = request.getPart("imagem"); // Pega o arquivo pelo 'name' do input
            if (filePart != null && filePart.getSize() > 0) {
                String originalFileName = Paths.get(filePart.getSubmittedFileName()).getFileName().toString();
                String extension = "";
                int i = originalFileName.lastIndexOf('.');
                if (i > 0) {
                    extension = originalFileName.substring(i);
                }
                String uniqueFileName = "logo_" + UUID.randomUUID().toString() + extension;

                try (InputStream fileContent = filePart.getInputStream()) {
                    Path destination = Paths.get(uploadFilePath + File.separator + uniqueFileName);
                    Files.copy(fileContent, destination, StandardCopyOption.REPLACE_EXISTING);
                    logoInfo = UPLOAD_DIR + "/" + uniqueFileName;
                }
            }
        } catch (Exception e) {
            jsonResponse = "{\"status\": \"error\", \"message\": \"Erro ao processar o upload da imagem.\"}";
            out.print(jsonResponse);
            out.flush();
            return;
        }

        // --- 4. PEGA OS DADOS DE TEXTO DO FORMULÁRIO ---
        String corSelecionada = request.getParameter("cor") != null ? request.getParameter("cor") : "Não definida";
        String tipografia = request.getParameter("tipografia") != null ? request.getParameter("tipografia") : "Não definida";
        String tamanhoTexto = request.getParameter("tamanho_texto") != null ? request.getParameter("tamanho_texto") : "Não definido";

        // --- 5. CRIA O ARQUIVO .TXT ---
        try {
            String conteudoArquivo = "--- Configurações Salvas do Sistema ---\n\n"
                    + "Cor do Tema: " + corSelecionada + "\n"
                    + "Tipografia: " + tipografia + "\n"
                    + "Tamanho do Texto: " + tamanhoTexto + "\n"
                    + "Arquivo da Logo: " + logoInfo + "\n";

            String timeStamp = new SimpleDateFormat("yyyy-MM-dd_HH-mm-ss").format(new Date());
            String nomeArquivoTxt = "configuracoes-salvas_" + timeStamp + ".txt";
            Path pathTxt = Paths.get(uploadFilePath + File.separator + nomeArquivoTxt);
            Files.writeString(pathTxt, conteudoArquivo);

            jsonResponse = "{\"status\": \"success\", \"message\": \"Configurações salvas com sucesso! O arquivo " + nomeArquivoTxt + " foi gerado.\"}" + pathTxt + "caminho";

        } catch (IOException e) {
            jsonResponse = "{\"status\": \"error\", \"message\": \"Erro ao salvar o arquivo de configurações.\"}";
        }

        // --- 6. ENVIA A RESPOSTA JSON DE VOLTA PARA O JAVASCRIPT ---
        out.print(jsonResponse);
        out.flush();
    }
}